# Litgrid — E-book Store Demo

A responsive React + FastAPI + MongoDB e-book storefront for VS Code demonstrations.
Includes a working frontend demo mode (localStorage-backed cart, wishlist, purchases, reader progress, dashboard) and a FastAPI/MongoDB backend scaffold with JWT-protected library/download routes.

## Requirements
- Node.js 18+
- Python 3.10+
- MongoDB Community Server or MongoDB Atlas (optional for frontend demo mode)

## Run the frontend (works without backend)
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. Demo mode is enabled by default. Use **Demo sign in** or create an account. Checkout is simulated and instantly adds books to My Books.

## Run the backend (MongoDB required)
```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env   # Windows; use cp on macOS/Linux
uvicorn app.main:app --reload
```
Set `MONGODB_URL` and `JWT_SECRET` in `backend/.env`. API docs: http://127.0.0.1:8000/docs

Seed sample data:
```bash
cd backend
python seed_db.py
```
Seed script inserts 25 sample titles across Fiction, Nonfiction, Poetry, Drama, Children's and YA. Covers use remote Unsplash image URLs; replace them with licensed artwork before publishing.

## Project structure
```text
Litgrid/
  frontend/
    src/
      App.jsx
      main.jsx
      data/books.js
      styles.css
    index.html
    package.json
    vite.config.js
  backend/
    app/
      main.py
      models.py
      security.py
      database.py
    seed_db.py
    requirements.txt
    .env.example
```

## Demo notes
- The UI is intentionally usable without configuring MongoDB. Browser demo state is saved in localStorage.
- The backend is a real FastAPI scaffold. Configure MongoDB to use persistent accounts, orders and reading progress.
- Checkout is simulated. Do not treat it as a real payment flow; connect Razorpay/Stripe and verify signed payment webhooks before production.
- Sample reader content is generated demo text. Secure file delivery is represented by a protected API endpoint; add licensed EPUB/PDF assets and object storage before deployment.
- Use HTTPS, rate limiting, email verification, password reset, audit logging, file validation/scanning, and production secrets before launch.
