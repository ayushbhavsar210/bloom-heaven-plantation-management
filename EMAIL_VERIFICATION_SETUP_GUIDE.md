# 📧 Email Verification with OTP - Complete Setup Guide

## ✅ Setup Complete!

Your Bloom Heaven app now has a complete email verification system with OTP. Here's everything that was set up:

---

## 🚀 Quick Start

### Step 1: Start the Backend Server
```bash
cd backend
npm start
# or for development with auto-reload:
npm run dev
```

The server will start on `http://localhost:5000`

### Step 2: Start the Frontend
```bash
cd Frontend
npm start
```

The app will open on `http://localhost:3000`

### Step 3: Test Registration Flow

1. Go to **http://localhost:3000/signup**
2. Fill in all required fields:
   - Full Name
   - Username
   - Email (use a valid email you can access)
   - Phone (10 digits)
   - Password (min 6 characters)
   - Confirm Password
   
3. Optional fields can be left empty:
   - Gender
   - Address
   - Pincode

4. Click **"Send OTP to Email"**
5. Check your email inbox for the OTP (may take a minute)
6. Enter the 6-digit OTP
7. Click **"Verify & Complete Registration"**
8. You'll be redirected to login
9. Login with your username/email and password

---

## 📧 Email Configuration

Your app is configured with Gmail SMTP:

**Email Server:** smtp.gmail.com:587
**Email:** bloomheaven2533@gmail.com
**Password:** rzuo kxns qavr qlvm

These are in `.env` file in the backend folder.

---

## 📁 New/Modified Files

### Backend Files:

1. **`.env`** - NEW
   - Email configuration
   - OTP settings
   - JWT secrets
   
2. **`utils/emailService.js`** - UPDATED
   - `sendOTPEmail()` - Sends OTP to user
   - `sendWelcomeEmail()` - Sends welcome after registration
   - HTML formatted emails with styling

3. **`controllers/authController.js`** - UPDATED
   - `requestOTP()` - Initiates registration with OTP
   - `verifyOTP()` - Verifies OTP and creates account
   - `generateOTP()` - Generates random OTP
   - `createRegister()` - Backwards compatible wrapper

4. **`routes/authRoute.js`** - UPDATED
   - `POST /request-otp` - Request OTP endpoint
   - `POST /verify-otp` - Verify OTP endpoint
   - Full Swagger documentation included

5. **`Server.js`** - UPDATED
   - Added dotenv configuration load

### Frontend Files:

1. **`src/page/Signup.jsx`** - COMPLETELY UPDATED
   - Two-step registration form
   - Real email OTP verification
   - Better UX with step indicators
   - All validation included

---

## 🗄️ Database Changes

### New MongoDB Collection: `pendingRegistrations`

Stores temporary registration data while waiting for OTP verification:
```json
{
  "_id": ObjectId,
  "name": "string",
  "username": "string",
  "email": "string",
  "password": "hashed_password",
  "phone": "string",
  "gender": "string",
  "address": "string",
  "pincode": "string",
  "otp": "string (6 digits)",
  "otpExpiry": Number(timestamp),
  "requestedAt": Date
}
```

### Updated `users` Collection

New fields added:
- `emailVerified: boolean` - Set to `true` only after OTP verification
- `createdAt: Date` - Account creation time
- `updatedAt: Date` - Last update time

---

## 📱 API Endpoints

### 1. Request OTP
```
POST /api/request-otp

Request:
{
  "name": "John Doe",
  "username": "johndoe",
  "email": "john@example.com",
  "phone": "9876543210",
  "password": "password123",
  "gender": "male",
  "address": "Surat",
  "pincode": "395006"
}

Response:
{
  "success": true,
  "message": "OTP sent to your email",
  "email": "john@example.com"
}
```

### 2. Verify OTP
```
POST /api/verify-otp

Request:
{
  "email": "john@example.com",
  "otp": "123456"
}

Response:
{
  "success": true,
  "message": "Email verified successfully! Your account has been created.",
  "userId": "mongo_id"
}
```

### 3. Login (unchanged)
```
POST /api/login

Request:
{
  "username": "johndoe",
  "password": "password123"
}

Response:
{
  "success": true,
  "accessToken": "token",
  "refreshToken": "token",
  "user": {...}
}
```

---

## ⏱️ OTP Behavior

- **OTP Validity:** 5 minutes (300000 ms)
- **OTP Format:** 6 random digits
- **Resend:** User can request new OTP anytime (replaces old one)
- **Auto-cleanup:** Pending registrations deleted after OTP expiry
- **Email:** Sent immediately upon request

---

## 🔧 Troubleshooting

### Email Not Being Received?

1. **Check backend logs** for email send errors
   ```
   ✅ Email service is ready to send messages
   ✅ OTP email sent successfully
   ```

2. **Check spam folder** - Gmail emails might go to spam

3. **Verify .env file exists** at `backend/.env`

4. **Make sure backend server is running** with `npm start` or `npm run dev`

### OTP Expired Error?

- OTP expires after 5 minutes
- Click "Change Email" and request a new OTP

### Email Already Registered?

- This email cannot be used again
- Use a different email address

### Username Already Exists?

- Choose a different username

---

## 🛡️ Security Features

✅ Passwords are hashed using bcryptjs
✅ OTP is generated randomly (not sequential)
✅ OTP stored temporarily only in pending collection
✅ OTP expires automatically after 5 minutes
✅ Email verification required for account creation
✅ User only created in database after verification
✅ Welcome email sent to verify email ownership

---

## 📊 Registration Flow Diagram

```
User fills form
        ↓
User clicks "Send OTP"
        ↓
Backend validates & generates OTP
        ↓
Email sent to user's inbox
        ↓
User receives OTP
        ↓
User enters OTP in form
        ↓
User clicks "Verify & Register"
        ↓
Backend verifies OTP
        ↓
Success: User created → Redirect to login
   OR
Error: OTP invalid/expired → Show error message
```

---

## 🎯 Next Steps

1. Test the complete registration flow
2. Check email templates in `emailService.js`
3. Customize email templates as needed
4. Add SMS OTP if required (optional enhancement)
5. Add admin dashboard for managing registrations

---

## 📞 Support

If you encounter any issues:

1. Check console logs (Frontend: Browser DevTools, Backend: Terminal)
2. Verify `.env` file has correct Gmail credentials
3. Ensure MongoDB is running
4. Restart backend server with `npm start`

---

**Setup completed on:** March 28, 2026
**Status:** ✅ Ready for testing
