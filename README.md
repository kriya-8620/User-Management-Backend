# User Management Backend 🚀

A secure and scalable User Management Backend built using **Node.js**, **Express.js**, and **MongoDB**.
This project implements modern authentication and security practices including **JWT-based authentication**, **refresh token rotation**, **email verification**, and **password reset functionality**.

---

## 📌 Features

* User Registration with Email Verification
* Secure Login using JWT Authentication
* Access Token & Refresh Token Implementation
* Refresh Token Rotation for Enhanced Security
* Logout with Token Invalidation
* Forgot Password & Reset Password Flow
* Password Hashing using bcrypt
* Protected Routes using Middleware
* Token Expiry Handling
* Secure Cookie-based Authentication
* Multiple Device Session Support (Optional)

---

## 🔐 Authentication Flow

### Registration Flow

1. User registers using email and password
2. Email verification token is generated
3. Verification email is sent to the user
4. User verifies email before login

### Login Flow

1. User logs in using credentials
2. Access Token and Refresh Token are generated
3. Tokens stored in HTTP-only cookies
4. Protected APIs require valid access token

### Refresh Token Flow

1. Access token expires
2. Refresh token used to generate new access token
3. Old refresh token replaced with new one

### Forgot Password Flow

1. User enters registered email
2. Password reset token generated
3. Reset link sent via email
4. User sets new password

---

## 🛠️ Tech Stack

* **Backend:** Node.js, Express.js
* **Database:** MongoDB
* **Authentication:** JWT (JSON Web Token)
* **Password Hashing:** bcrypt
* **Email Service:** Nodemailer
* **Environment Management:** dotenv

---

## 📂 Project Structure

```
user-management-backend/
│
├── controllers/
├── models/
├── routes/
├── middlewares/
├── utils/
├── config/
├── .env
├── server.js
└── package.json
```

---

## 🔑 Environment Variables

Create a `.env` file and add:

```
PORT=5000

MONGO_URI=your_mongodb_connection

ACCESS_TOKEN_SECRET=your_access_secret
REFRESH_TOKEN_SECRET=your_refresh_secret

EMAIL_USER=your_email
EMAIL_PASS=your_email_password
```

---

## 🚀 Installation & Setup

Clone the repository:

```
git clone https://github.com/your-username/user-management-backend.git
```

Install dependencies:

```
npm install
```

Run the server:

```
npm run dev
```

Server will run at:

```
http://localhost:5000
```

---

## 🔒 Security Features

* JWT Authentication
* Refresh Token Rotation
* Token Expiry Handling
* Password Hashing
* Email Verification
* Secure Password Reset
* HTTP-only Cookies

---

## 📬 API Endpoints

### Authentication Routes

```
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
POST /api/auth/refresh-token
POST /api/auth/forgot-password
POST /api/auth/reset-password/:token
GET  /api/auth/verify-email/:token
```

---

## 🎯 Future Improvements

* Role-Based Access Control (RBAC)
* Multi-Factor Authentication (MFA)
* Login Activity Logs
* Rate Limiting
* Account Lock after multiple failed attempts

---

## 👨‍💻 Author

Krishna Koley
Backend Developer | Node.js | MongoDB | Authentication Systems
