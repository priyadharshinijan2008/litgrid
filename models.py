from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import Literal, Optional
from datetime import datetime, timezone

def now():
    return datetime.now(timezone.utc)

class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    password: str = Field(min_length=8)

class UserPublic(BaseModel):
    id: str
    name: str
    email: EmailStr
    role: Literal["user", "admin"] = "user"
    avatar: Optional[str] = None
    wishlist: list[str] = []

class Character(BaseModel):
    name: str
    role: Literal["Protagonist", "Antagonist", "Supporting"]
    bio: str = ""
    avatar_url: Optional[str] = None

class Book(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    title: str
    author: str
    category: Literal["Fiction", "Nonfiction", "Other"]
    sub_genre: str
    price_inr: float = Field(ge=0)
    cover_image_url: str
    description: str
    formats: list[Literal["EPUB", "PDF"]]
    file_urls: dict[str, str] = {}
    sample_url: Optional[str] = None
    characters: list[Character] = []
    rating: float = Field(default=0, ge=0, le=5)
    pages: int = 0
    is_trending: bool = False
    isbn: str = ""
    model_config = ConfigDict(populate_by_name=True)

class OrderLine(BaseModel):
    book_id: str
    price_paid_inr: float

class Order(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    user_id: str
    books: list[OrderLine]
    total_amount_inr: float
    payment_status: Literal["pending", "paid", "failed"] = "pending"
    created_at: datetime = Field(default_factory=now)
    model_config = ConfigDict(populate_by_name=True)

class ReadingProgress(BaseModel):
    user_id: str
    book_id: str
    current_page: int = 1
    cfi: Optional[str] = None
    percentage: float = Field(default=0, ge=0, le=100)
    status: Literal["Reading", "Completed"] = "Reading"
    last_read_at: datetime = Field(default_factory=now)

class ReviewCreate(BaseModel):
    book_id: str
    rating: int = Field(ge=1, le=5)
    comment: str = Field(min_length=3, max_length=2000)
