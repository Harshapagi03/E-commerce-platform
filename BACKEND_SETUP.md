# LUXE Backend Setup - Gmail API Email Verification

## Overview
This backend enables **automatic email verification** when users register on the LUXE e-commerce platform using Gmail's SMTP service.

---

## 📋 Prerequisites

- **Node.js** installed (v14 or higher) - [Download here](https://nodejs.org/)
- **Gmail account** 
- **Git** (optional, for version control)

---

## 🚀 Quick Setup (5 minutes)

### Step 1: Install Node Modules
```bash
npm install
```

This installs:
- `express` - Web server framework
- `cors` - Cross-origin request handling
- `nodemailer` - Email sending service
- `dotenv` - Environment variable management

### Step 2: Get Gmail App Password

Since regular Gmail password won't work with Nodemailer, you need an **App Password**:

1. Go to [Google Account Settings](https://myaccount.google.com/)
2. Click **Security** (left sidebar)
3. Enable **2-Step Verification** (if not already enabled)
4. Scroll down and find **App passwords**
5. Select **Mail** and **Windows Computer** (or your OS)
6. Click **Generate**
7. Google will show a 16-character password - **copy this**

### Step 3: Create .env File

Create a file named `.env` in the root directory (same folder as `server.js`):

```bash
# Windows PowerShell
New-Item .env

# macOS/Linux
touch .env
```

Open `.env` and paste:
```
GMAIL_EMAIL=your-email@gmail.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
PORT=3001
```

**Replace:**
- `your-email@gmail.com` - Your actual Gmail address
- `xxxx xxxx xxxx xxxx` - The 16-character App Password from Step 2

### Step 4: Start the Server

```bash
npm start
```

You should see:
```
╔════════════════════════════════════════════════════════════╗
║         LUXE E-Commerce Backend Server Started             ║
╠════════════════════════════════════════════════════════════╣
║  Server running at: http://localhost:3001
║  API Base URL: http://localhost:3001/api
║  Health Check: http://localhost:3001/api/health
╚════════════════════════════════════════════════════════════╝

✅ Gmail Email: your-email@gmail.com
```

---

## ✅ Test the Backend

### Check if server is running:
```
http://localhost:3001/api/health
```

Should return:
```json
{
  "status": "Server is running",
  "timestamp": "2026-02-16T..."
}
```

### View registered users (debug):
```
http://localhost:3001/api/debug/users
```

---

## 🔌 How It Works

When a user registers on the website:

1. **Frontend** sends registration data to the backend
2. **Backend** validates the email and password
3. **Backend** generates a verification code
4. **Backend** sends verification email via Gmail
5. **User** clicks link in email
6. **Frontend** confirms email is verified
7. **User** can now login

---

## 📧 Email Endpoints

### Register User
```
POST http://localhost:3001/api/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

Response:
```json
{
  "success": true,
  "message": "Registration successful. Check your email for verification link.",
  "email": "john@example.com"
}
```

### Verify Email
```
POST http://localhost:3001/api/verify-email
Content-Type: application/json

{
  "email": "john@example.com",
  "code": "abc123def456"
}
```

### Resend Verification Email
```
POST http://localhost:3001/api/resend-verification
Content-Type: application/json

{
  "email": "john@example.com"
}
```

### Login
```
POST http://localhost:3001/api/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

---

## 🐛 Troubleshooting

### ❌ "Cannot find module 'express'"
**Solution:** Run `npm install`

### ❌ "Gmail configured but emails not sending"
**Solutions:**
1. Check `.env` file has correct Gmail email and App Password
2. Verify 2-Step Verification is enabled on your Google Account
3. Check if the App Password was created for "Mail" app
4. Try regenerating the App Password

### ❌ "CORS Error when calling from frontend"
**Solution:** Make sure the server is running on `http://localhost:3001`

### ❌ Port 3001 already in use
**Solution:** Change `PORT` in `.env` file to an unused port (e.g., 3002, 3003)

---

## 🔧 Development Mode

For auto-restarting when you make changes:

```bash
npm install --save-dev nodemon
npm run dev
```

---

## 🌐 Deployment (Production)

For deploying to production:

1. Use a real database (MongoDB, PostgreSQL) instead of in-memory storage
2. Hash passwords with bcrypt
3. Use environment variables from your hosting platform
4. Enable HTTPS
5. Consider professional email services (SendGrid, Amazon SES)

Example with SendGrid:
```javascript
const transporter = nodemailer.createTransport({
  host: 'smtp.sendgrid.net',
  port: 587,
  auth: {
    user: 'apikey',
    pass: process.env.SENDGRID_API_KEY
  }
});
```

---

## 📚 Useful Links

- [Nodemailer Documentation](https://nodemailer.com/)
- [Gmail App Passwords](https://support.google.com/accounts/answer/185833)
- [Express.js Guide](https://expressjs.com/)
- [CORS Explanation](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)

---

## ✍️ Notes

- Users' data is currently stored in memory and will be lost when server restarts
- For production, integrate with a real database
- Test with the `/api/debug/users` endpoint before going live
