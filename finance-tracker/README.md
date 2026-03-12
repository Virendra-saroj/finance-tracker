# 💰 Finance Tracker — Full-Stack MERN Application

A production-ready finance tracker with JWT authentication, OTP email verification, and full transaction management (filtering, sorting, pagination).

---

## 🗂️ Project Structure

```
finance-tracker/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      # Signup, Signin, OTP, Password Reset
│   │   ├── transactionController.js
│   │   └── userController.js
│   ├── middleware/
│   │   └── authMiddleware.js      # JWT protect middleware
│   ├── models/
│   │   ├── User.js
│   │   ├── Transaction.js
│   │   └── OTP.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── transactionRoutes.js
│   │   └── userRoutes.js
│   ├── utils/
│   │   └── sendOTP.js             # Nodemailer OTP sender & verifier
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── TransactionForm.jsx
    │   │   ├── TransactionList.jsx
    │   │   └── Pagination.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── Signup.jsx
    │   │   ├── Signin.jsx
    │   │   ├── ForgotPassword.jsx
    │   │   ├── Home.jsx
    │   │   └── Profile.jsx
    │   ├── services/
    │   │   └── api.js             # Axios instance + API calls
    │   ├── App.jsx
    │   ├── index.js
    │   └── index.css
    ├── tailwind.config.js
    ├── postcss.config.js
    └── package.json
```

---

## ⚙️ Environment Variables

### Backend (`backend/.env`)

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/finance-tracker
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

> **Gmail App Password**: Go to Google Account → Security → 2-Step Verification → App Passwords → Generate one for "Mail".

### Frontend (`frontend/.env`) *(optional)*

```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 🚀 Installation & Running

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- Gmail account with App Password

### 1. Clone the repository

```bash
git clone <repo-url>
cd finance-tracker
```

### 2. Setup Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your credentials
npm run dev         # Development (nodemon)
# or
npm start           # Production
```

Backend runs at: `http://localhost:5000`

### 3. Setup Frontend

```bash
cd frontend
npm install
npm start
```

Frontend runs at: `http://localhost:3000`

---

## 🔐 Authentication Flow

### Signup
1. User submits email → `POST /api/auth/send-otp`
2. OTP sent to email (valid 5 min)
3. User enters OTP + username + password → `POST /api/auth/signup`
4. Account created, JWT returned

### Signin
1. `POST /api/auth/signin` with email + password
2. JWT token returned and stored in localStorage

### Forgot Password
1. `POST /api/auth/forgot-password` with email
2. OTP sent to email
3. `POST /api/auth/reset-password` with email + otp + newPassword

---

## 📡 API Reference

### Auth Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/send-otp` | — | Send signup OTP |
| POST | `/api/auth/signup` | — | Create account with OTP |
| POST | `/api/auth/signin` | — | Login |
| POST | `/api/auth/forgot-password` | — | Send reset OTP |
| POST | `/api/auth/reset-password` | — | Reset password with OTP |
| POST | `/api/auth/change-password` | ✅ JWT | Change password |

### Transaction Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/transactions` | ✅ JWT | Get transactions (paginated) |
| POST | `/api/transactions` | ✅ JWT | Add transaction |
| DELETE | `/api/transactions/:id` | ✅ JWT | Delete transaction |

### User Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/user/profile` | ✅ JWT | Get user profile |

### Transaction Query Parameters

```
GET /api/transactions?page=1&limit=10&type=income&startDate=2024-01-01&endDate=2024-12-31&minAmount=100&maxAmount=5000&sortBy=date&sortOrder=desc
```

---

## 📮 Example API Requests

### Signup Flow

```bash
# Step 1: Send OTP
curl -X POST http://localhost:5000/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com"}'

# Step 2: Create Account
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"username":"johndoe","email":"user@example.com","password":"secret123","otp":"483921"}'
```

### Add Transaction

```bash
curl -X POST http://localhost:5000/api/transactions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"type":"income","description":"Monthly Salary","amount":75000}'
```

### Get Transactions with Filters

```bash
curl "http://localhost:5000/api/transactions?page=1&limit=10&type=expense&sortBy=amount&sortOrder=desc" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 🎨 Features

- **Dark UI** with Tailwind CSS — responsive across mobile, tablet, desktop
- **3-step Signup** with OTP email verification
- **JWT Auth** stored in localStorage with auto-logout on 401
- **Dashboard Stats** — Total Income, Total Expense, Balance
- **Doughnut Chart** (Chart.js) for income vs expense visualization
- **Server-side Pagination** — 10 transactions/page by default
- **Advanced Filters** — by type, date range, amount range
- **Sorting** — by date, amount, or type
- **OTP Auto-expiry** — MongoDB TTL index deletes expired OTPs

---

## 🛡️ Security

- Passwords hashed with **bcrypt** (12 rounds)
- JWT tokens expire in **7 days**
- OTPs expire in **5 minutes**
- Protected routes on both frontend and backend
- Input validation on all endpoints
- CORS configured for frontend origin only

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Tailwind CSS, Axios, React Router v6 |
| Charts | Chart.js + react-chartjs-2 |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (jsonwebtoken), bcryptjs |
| Email | Nodemailer (Gmail) |
| Dev | nodemon |
