# 🚀 Email Verification - Quick Reference

## 📋 What Was Done

✅ **Backend:**
- Created `.env` with Gmail SMTP config
- Updated `emailService.js` with nodemailer setup
- Enhanced `authController.js` with OTP functions
- Added 2 new API routes: `/request-otp` and `/verify-otp`
- Updated `Server.js` to load .env

✅ **Frontend:**
- Completely rewrote `Signup.jsx` with 2-step registration
- Step 1: Fill form → Send OTP to email
- Step 2: Enter OTP → Verify & create account

✅ **Database:**
- New collection: `pendingRegistrations` (auto-created)

---

## 🎯 How to Test

### Terminal 1 - Backend
```bash
cd backend
npm start
```

### Terminal 2 - Frontend  
```bash
cd Frontend
npm start
```

### Browser
1. Visit http://localhost:3000/signup
2. Fill form with test data
3. Click "Send OTP to Email"
4. Check email (bloomheaven2533@gmail.com inbox/spam)
5. Enter OTP in form
6. Click "Verify & Complete Registration"
7. Login with credentials

---

## 📧 Email Configuration

**Email:** bloomheaven2533@gmail.com
**App Password:** rzuo kxns qavr qlvm
**SMTP:** smtp.gmail.com:587
**Location:** `backend/.env`

---

## ⏱️ Key Settings

- **OTP Length:** 6 digits
- **OTP Expiry:** 5 minutes
- **Email Service:** Gmail SMTP
- **Password Requirement:** Min 6 characters
- **Phone Requirement:** 10 digits

---

## 📊 New API Routes

### 1️⃣ Request OTP
```
POST /api/request-otp
```

Sample request:
```json
{
  "name": "Ashish Kumar",
  "username": "ashishkumar",
  "email": "test@gmail.com",
  "phone": "9876543210",
  "password": "password123"
}
```

### 2️⃣ Verify OTP
```
POST /api/verify-otp
```

Sample request:
```json
{
  "email": "test@gmail.com",
  "otp": "123456"
}
```

---

## 🔑 Important Notes

⚠️ **Must Do:**
1. Make sure `.env` file exists in backend folder
2. Backend server MUST be running on port 5000
3. MongoDB connection must be working
4. Use email you can access to receive OTP

⚠️ **Email Delays:**
- First time emails might take 30 seconds
- Gmail may send to spam folder
- Check both inbox and spam

⚠️ **OTP Expiry:**
- OTP expires in 5 minutes
- If expired, click "Change Email" and request new OTP
- User account only created AFTER OTP verification

---

## 🗂️ Files Modified

```
backend/
  ├── .env (NEW) ⭐
  ├── Server.js (UPDATED)
  ├── controllers/
  │   └── authController.js (UPDATED)
  ├── routes/
  │   └── authRoute.js (UPDATED)
  └── utils/
      └── emailService.js (UPDATED)

Frontend/
  └── src/
      └── page/
          └── Signup.jsx (UPDATED)
```

---

## ✅ Verification Checklist

Before testing, verify:

- [ ] `.env` file exists in backend folder
- [ ] Gmail SMTP credentials in `.env` are correct
- [ ] MongoDB is running
- [ ] Backend dependencies installed (`npm install`)
- [ ] Frontend dependencies installed (`npm install`)
- [ ] Backend runs without errors (`npm start`)
- [ ] Frontend runs without errors (`npm start`)

---

## 🎨 Email Templates

Two email templates are sent automatically:

1. **OTP Email** - Professional HTML email with 6-digit OTP code
2. **Welcome Email** - Sent after successful verification with login link

Both templates can be customized in `backend/utils/emailService.js`

---

## 🆘 If Something Goes Wrong

### Email not received?
- Check spam folder
- Verify email in `.env` is correct
- Check backend console for errors
- Make sure backend is running

### OTP expired?
- Request a new OTP (5 minute limit)
- The new OTP replaces the old one

### Database error?
- Make sure MongoDB is running
- Check MongoDB connection string in config

### Password too short?
- Minimum 6 characters required
- Update password in form

---

## 📞 Quick Commands

Start backend:
```bash
cd backend && npm start
```

Start frontend:
```bash
cd Frontend && npm start
```

Install backend deps:
```bash
cd backend && npm install
```

Install frontend deps:
```bash
cd Frontend && npm install
```

---

**Status:** ✅ Ready to Test!
**Created:** March 28, 2026
