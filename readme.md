# 📌 Task Management Backend (MEAN Stack)

Backend service for a **role-based task management application** built with Node.js, Express, MongoDB, and JWT authentication.

---

## 🚀 Features

- 🔐 JWT Authentication (Access + Refresh Tokens)
- 📧 OTP-based Email Verification (SendGrid integrated)
- 👥 Role-Based Authorization:
  - Manager
  - Team Lead
  - Employee
- 🧠 Hierarchy-based access control
- 📋 Task Management with Kanban Board
- 🔄 Token Refresh & Logout support
- ✅ Input validation & error handling

---

## 🧱 Tech Stack

- Node.js
- Express.js
- MongoDB + Mongoose
- JWT (Authentication)
- bcrypt (Password hashing)
- SendGrid (Email service)

---

## 📁 Project Structure

```
src/
 ├── modules/
 │   ├── auth/
 │   ├── user/
 │   ├── task/
 │
 ├── config/
 ├── utils/
 ├── middlewares/
 ├── app.ts
 └── server.ts
```

---

## ⚙️ Local Setup

### 1. Clone Repository

```bash
git clone <your-repo-url>
cd backend
```

---

### 2. Install Dependencies

```bash
npm install
```

---

### 3. Setup Environment Variables

Create `.env` file using `.env.example`:

```bash
cp .env.example .env
```

Update values:

```env
PORT=3000

MONGO_URI=your_mongodb_uri

JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret

SENDGRID_API_KEY=your_sendgrid_key
FROM_EMAIL=your_verified_email

OTP_EXPIRY_MINUTES=5
```

---

### 4. Run the Server

```bash
npm run dev
```

---

## 🔐 Authentication Flow

### Register
- User registers with name, email, password
- OTP is generated and sent (currently returned in response for testing)
- Default role: Manager

### Verify OTP
- Validates OTP and activates account
- Returns:
  - Access Token (15 min)
  - Refresh Token (7 days)

### Login
- Requires verified user
- Returns tokens

### Refresh Token
- Generates new tokens

### Logout
- Clears stored refresh token

---

## 👥 Role-Based Access Control

### Manager
- Can view all users
- Can assign tasks to anyone in hierarchy

### Team Lead
- Can manage employee tasks

### Employee
- Can only manage own tasks

---

## 📋 Task Management

Kanban columns:
- backlog
- todo
- inprogress
- review
- done

### Features
- Create Task
- Update Task
- Delete Task
- Move Task
- Reorder Tasks
- Assign Task (based on role)

---

## 📡 API Overview

### Auth Routes
POST   /api/auth/register  
POST   /api/auth/verify-otp  
POST   /api/auth/login  
POST   /api/auth/refresh  
POST   /api/auth/logout  
GET    /api/auth/email-available  

---

### User Routes
GET    /api/users  
GET    /api/users/:id  
POST   /api/users  
GET    /api/users/team-tree  

---

### Task Routes
POST   /api/tasks  
GET    /api/tasks/board  
PATCH  /api/tasks/:id  
DELETE /api/tasks/:id  
PATCH  /api/tasks/:id/move  
PATCH  /api/tasks/reorder  
GET    /api/tasks/:id  

---

## 🔁 Token Strategy

- Access Token → 15 min
- Refresh Token → 7 days
