# 🎓 Student CRUD Portal — React + Node.js + TypeScript

A full-stack student management system with **2-level AES encryption**, CRUD operations, and JWT-protected routes.

---

## 🚀 Tech Stack

| Layer       | Technology                              |
|-------------|------------------------------------------|
| Frontend    | React 18 + TypeScript + Vite            |
| Backend     | Node.js + Express + TypeScript           |
| Database    | MongoDB (via Mongoose)                  |
| Encryption  | CryptoJS AES (2 levels)                 |
| Routing     | React Router v6                         |
| HTTP Client | Axios                                   |
| Styling     | Pure CSS (custom design system)         |

---

## 🔐 Encryption Flow

```
Frontend (Level 1 - AES)         Backend (Level 2 - AES)
────────────────────────────────────────────────────────

Register/Login:
  Plain data
    → encryptField (L1, frontend key)
      → POST to API
        → encryptField (L2, backend key)
          → Stored in MongoDB (double-encrypted)

Fetch students:
  MongoDB (double-encrypted)
    → decryptField (L2 strip, backend key)
      → Returns L1-encrypted JSON to frontend
        → decryptField (L1, frontend key)
          → Displays plain data in table
```

- **Level 1**: Frontend encrypts every field using `FRONTEND_KEY` before any network call.
- **Level 2**: Backend re-encrypts every field using `BACKEND_KEY` before writing to MongoDB.
- On reads, the backend strips only Level 2 — the frontend receives Level-1 encrypted data and decrypts it locally.
- Passwords are **never** returned from the API.

---

## 📁 Folder Structure

```
task-react-node-typescript/
├── client/                        # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── LoginForm.tsx      # Email + password login with validation
│   │   │   ├── StudentForm.tsx    # Create / Edit student form
│   │   │   └── StudentList.tsx    # Table with search, edit, delete
│   │   ├── utils/
│   │   │   ├── api.ts             # Axios instance
│   │   │   └── crypto.ts          # Level-1 AES encryption helpers
│   │   ├── App.tsx                # Router + Navbar + Protected routes
│   │   ├── App.css                # Full UI styling
│   │   └── main.tsx               # Entry point
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── server/                        # Express backend
│   ├── src/
│   │   ├── controllers/
│   │   │   └── studentController.ts  # All CRUD handlers + login
│   │   ├── models/
│   │   │   └── Student.ts            # Mongoose schema
│   │   ├── routes/
│   │   │   └── studentRoutes.ts      # API route definitions
│   │   ├── utils/
│   │   │   └── crypto.ts             # Level-2 AES encryption helpers
│   │   ├── app.ts                    # Express app + CORS + middleware
│   │   └── server.ts                 # MongoDB connect + server start
│   ├── .env
│   ├── package.json
│   └── tsconfig.json
│
└── README.md
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js ≥ 18
- MongoDB running locally on port `27017` (or a MongoDB Atlas URI)

### 1. Install dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 2. Configure environment

The `server/.env` file is pre-configured for local development:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/student_crud
JWT_SECRET=your_jwt_secret_key_change_in_production
BACKEND_ENCRYPTION_KEY=BackendSecretKey32CharactersLong!
FRONTEND_ENCRYPTION_KEY=FrontendKey32CharactersLongXXXXX!
```

> ⚠️ Change these keys in production!

### 3. Start the servers

**Terminal 1 — Backend:**
```bash
cd server
npm run dev
# Server runs on http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd client
npm run dev
# App runs on http://localhost:5173
```

---

## 📡 API Routes

| Method | Endpoint              | Description              |
|--------|-----------------------|--------------------------|
| POST   | `/api/login`          | Login (L1-encrypted body)|
| POST   | `/api/register`       | Create student           |
| GET    | `/api/students`       | Get all students         |
| PUT    | `/api/student/:id`    | Update student           |
| DELETE | `/api/student/:id`    | Delete student           |
| GET    | `/health`             | Health check             |

---

## ✨ Features

- ✅ Login with email & password validation
- ✅ Student registration with 8 fields
- ✅ CRUD: Create, Read, Update, Delete
- ✅ 2-level AES encryption (frontend + backend)
- ✅ Search/filter student list
- ✅ Protected routes (auth guard)
- ✅ Responsive design
- ✅ Delete confirmation modal
- ✅ Toast notifications

---

## 🧪 Test Credentials

Register a student first via the registration form, then use those credentials to log in.
