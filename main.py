from fastapi import FastAPI, Depends, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from bson import ObjectId
from pathlib import Path
from datetime import datetime, timezone
from .database import db
from .config import settings
from .models import UserCreate, ReviewCreate, ReadingProgress
from .security import hash_password, verify_password, make_token, current_user, require_admin

app = FastAPI(title="Litgrid API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=[settings.frontend_origin], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
UPLOADS = Path("uploads")
UPLOADS.mkdir(exist_ok=True)

def serialize(doc):
    if not doc: return None
    doc["id"] = str(doc.pop("_id"))
    return doc

@app.on_event("startup")
async def indexes():
    await db.users.create_index("email", unique=True)
    await db.orders.create_index([("user_id", 1), ("payment_status", 1)])
    await db.reading_progress.create_index([("user_id", 1), ("book_id", 1)], unique=True)
    await db.reviews.create_index([("user_id", 1), ("book_id", 1)], unique=True)

@app.get("/health")
async def health(): return {"status": "ok", "service": "Litgrid API"}

@app.post("/auth/register")
async def register(payload: UserCreate):
    if await db.users.find_one({"email": payload.email}):
        raise HTTPException(409, "Email already registered")
    doc = {"name": payload.name, "email": payload.email, "password_hash": hash_password(payload.password),
           "role": "user", "avatar": None, "wishlist": [], "created_at": datetime.now(timezone.utc)}
    result = await db.users.insert_one(doc)
    return {"access_token": make_token(str(result.inserted_id)), "token_type": "bearer"}

@app.post("/auth/login")
async def login(payload: dict):
    user = await db.users.find_one({"email": payload.get("email")})
    if not user or not verify_password(payload.get("password", ""), user["password_hash"]):
        raise HTTPException(401, "Incorrect email or password")
    return {"access_token": make_token(str(user["_id"])), "token_type": "bearer"}

@app.get("/auth/me")
async def me(user=Depends(current_user)):
    return {"id": str(user["_id"]), "name": user["name"], "email": user["email"], "role": user["role"], "avatar": user.get("avatar"), "wishlist": user.get("wishlist", [])}

@app.get("/books")
async def list_books(category: str | None = None, q: str | None = None, genre: str | None = None):
    query = {}
    if category: query["category"] = category
    if genre: query["sub_genre"] = genre
    if q: query["$or"] = [{"title": {"$regex": q, "$options": "i"}}, {"author": {"$regex": q, "$options": "i"}}, {"isbn": {"$regex": q, "$options": "i"}}]
    return [serialize(x) async for x in db.books.find(query).limit(200)]

@app.get("/books/{book_id}")
async def book_detail(book_id: str):
    if not ObjectId.is_valid(book_id): raise HTTPException(404, "Book not found")
    book = await db.books.find_one({"_id": ObjectId(book_id)})
    if not book: raise HTTPException(404, "Book not found")
    return serialize(book)

@app.post("/orders/checkout")
async def checkout(payload: dict, user=Depends(current_user)):
    book_ids = payload.get("book_ids", [])
    if not book_ids: raise HTTPException(400, "Cart is empty")
    ids = [ObjectId(x) for x in book_ids if ObjectId.is_valid(x)]
    found = [b async for b in db.books.find({"_id": {"$in": ids}})]
    if len(found) != len(set(book_ids)): raise HTTPException(400, "One or more books are invalid")
    lines = [{"book_id": str(b["_id"]), "price_paid_inr": float(b["price_inr"])} for b in found]
    total = sum(x["price_paid_inr"] for x in lines)
    # Demo-only payment confirmation. Replace with verified Razorpay/Stripe webhook flow.
    result = await db.orders.insert_one({"user_id": str(user["_id"]), "books": lines, "total_amount_inr": total,
                                         "payment_status": "paid", "created_at": datetime.now(timezone.utc)})
    return {"order_id": str(result.inserted_id), "payment_status": "paid", "total_amount_inr": total}

async def owns_book(user_id: str, book_id: str):
    return await db.orders.find_one({"user_id": user_id, "payment_status": "paid", "books.book_id": book_id})

@app.get("/library")
async def library(user=Depends(current_user)):
    user_id = str(user["_id"])
    orders = [o async for o in db.orders.find({"user_id": user_id, "payment_status": "paid"})]
    ids = list({line["book_id"] for o in orders for line in o["books"]})
    object_ids = [ObjectId(x) for x in ids if ObjectId.is_valid(x)]
    return [serialize(b) async for b in db.books.find({"_id": {"$in": object_ids}})]

@app.get("/library/{book_id}/download/{fmt}")
async def download(book_id: str, fmt: str, user=Depends(current_user)):
    if fmt.upper() not in ("PDF", "EPUB"): raise HTTPException(400, "Format must be PDF or EPUB")
    if not await owns_book(str(user["_id"]), book_id): raise HTTPException(403, "Purchase required")
    if not ObjectId.is_valid(book_id): raise HTTPException(404, "Book not found")
    book = await db.books.find_one({"_id": ObjectId(book_id)})
    if not book: raise HTTPException(404, "Book not found")
    path = book.get("file_urls", {}).get(fmt.upper())
    if not path or not Path(path).is_file(): raise HTTPException(404, "Digital file is not configured")
    return FileResponse(path, filename=Path(path).name)

@app.put("/reading-progress")
async def update_progress(payload: ReadingProgress, user=Depends(current_user)):
    if payload.user_id != str(user["_id"]): raise HTTPException(403, "User mismatch")
    if not await owns_book(payload.user_id, payload.book_id): raise HTTPException(403, "Purchase required")
    data = payload.model_dump()
    data["last_read_at"] = datetime.now(timezone.utc)
    await db.reading_progress.update_one({"user_id": payload.user_id, "book_id": payload.book_id}, {"$set": data}, upsert=True)
    return {"saved": True}

@app.get("/reading-progress")
async def get_progress(user=Depends(current_user)):
    return [x async for x in db.reading_progress.find({"user_id": str(user["_id"])}, {"_id": 0})]

@app.post("/reviews")
async def create_review(payload: ReviewCreate, user=Depends(current_user)):
    if not await owns_book(str(user["_id"]), payload.book_id): raise HTTPException(403, "Verified purchase required")
    await db.reviews.update_one({"user_id": str(user["_id"]), "book_id": payload.book_id},
        {"$set": {**payload.model_dump(), "user_id": str(user["_id"]), "created_at": datetime.now(timezone.utc)}}, upsert=True)
    return {"saved": True}

@app.get("/books/{book_id}/reviews")
async def reviews(book_id: str):
    return [serialize(x) async for x in db.reviews.find({"book_id": book_id}).limit(100)]

@app.post("/admin/books")
async def create_book(payload: dict, user=Depends(require_admin)):
    result = await db.books.insert_one(payload)
    return {"id": str(result.inserted_id)}

@app.put("/admin/books/{book_id}")
async def edit_book(book_id: str, payload: dict, user=Depends(require_admin)):
    if not ObjectId.is_valid(book_id): raise HTTPException(404, "Book not found")
    await db.books.update_one({"_id": ObjectId(book_id)}, {"$set": payload})
    return {"updated": True}

@app.delete("/admin/books/{book_id}")
async def delete_book(book_id: str, user=Depends(require_admin)):
    if not ObjectId.is_valid(book_id): raise HTTPException(404, "Book not found")
    await db.books.delete_one({"_id": ObjectId(book_id)})
    return {"deleted": True}

@app.post("/admin/upload")
async def upload_file(file: UploadFile = File(...), user=Depends(require_admin)):
    suffix = Path(file.filename).suffix.lower()
    if suffix not in {".pdf", ".epub", ".jpg", ".jpeg", ".png", ".webp"}:
        raise HTTPException(400, "Unsupported file type")
    target = UPLOADS / f"{ObjectId()}{suffix}"
    target.write_bytes(await file.read())
    return {"path": str(target)}
