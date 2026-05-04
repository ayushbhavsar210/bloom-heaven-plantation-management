# Gardening Management System

A full-stack gardening and landscaping management platform for customers, staff, and admins. The app helps users explore services, book gardening work, purchase packages, track payments, raise complaints, and manage plant-related requests from one place.

## Highlights

- Customer, staff, and admin dashboards
- Services, packages, bookings, cart, wishlist, and payments
- Plant health features and image upload support
- Complaint, maintenance, notification, and report management
- Email verification, authentication, and role-based access
- Swagger API documentation for the backend

## Tech Stack

- Frontend: React, React Router, Mantine, MUI, Bootstrap, Framer Motion
- Backend: Node.js, Express, MongoDB, JWT, Multer, Nodemailer, Razorpay
- API docs: Swagger UI

## Project Structure

```text
backend/   Express API, database config, controllers, routes, middleware
Frontend/  React client application
```

## Getting Started

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd gardening-mangement
```

### 2. Configure the backend

Create a file at `backend/.env` and add the values your app needs:

```env
DB_NAME=landscapingandgardenDB
DB_URL=mongodb://127.0.0.1:27017
MONGODB_URI=
MONGODB_ATLAS_URI=
MONGODB_FALLBACK_URI=

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=
EMAIL_PASSWORD=
EMAIL_FROM=

RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=

PLANT_ID_API_KEY=
PLANT_ID_API_KEYS=
CROP_HEALTH_API_KEY=
CROP_HEALTH_API_KEYS=
```

If you use MongoDB Atlas, set `MONGODB_URI` or `MONGODB_ATLAS_URI`. For local development, `DB_URL` is enough.

### 3. Install backend dependencies

```bash
cd backend
npm install
```

### 4. Install frontend dependencies

```bash
cd ..\Frontend
npm install
```

### 5. Run the app

Open two terminals:

```bash
cd backend
npm run dev
```

```bash
cd Frontend
npm start
```

The backend runs on `http://localhost:5000` and the frontend runs on `http://localhost:3000`.

## Available Scripts

### Backend

- `npm start` - start the API server
- `npm run dev` - start the API server with nodemon

### Frontend

- `npm start` - start the React development server
- `npm run build` - create a production build
- `npm test` - run the React test runner

## API Documentation

Swagger docs are available at `http://localhost:5000/api-docs` when the backend is running.

## Main Features

- Public website pages for services, projects, galleries, testimonials, and contact
- User panel for bookings, package purchases, payments, profile, support, cart, and wishlist
- Admin panel for management and reporting
- Staff panel for assigned operations and workflow handling
- Image upload support for plant-related records

## Notes

- The backend expects MongoDB to be available either locally or through Atlas.
- The frontend is configured to proxy API requests to `http://localhost:5000`.
- Some helper scripts in `backend/` are meant for maintenance and database updates.

## License

This project currently does not include a license file.
