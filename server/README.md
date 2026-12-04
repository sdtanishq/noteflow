# NoteFlow

**Write it down. Let AI make it better.**

NoteFlow is a notes app where you sign up securely, write notes with optional images, and let AI polish your title and description.

## Status

- Backend authentication: done
- Notes, AI, images and pagination: in progress
- Frontend: coming soon

## Features

- [x] **Authentication**: register and login with email OTP verification
- [ ] **AI enhancement**: improve a note's description (and title) with one click
- [ ] **Notes CRUD**: create, read, update and delete your own notes
- [ ] **Image upload**: add an optional image to a note (title and description only also work)
- [ ] **Pagination**: loads 20 notes at a time, with a "Show more" button for the next 20

## Tech stack

- **Runtime and framework:** Node.js, Express 5
- **Database:** MongoDB with Mongoose
- **Auth and security:** JWT in an httpOnly cookie, bcrypt, cookie-parser
- **Validation:** Zod
- **Email:** Nodemailer
- **Config:** dotenv
- **Dev tool:** Nodemon

## Authentication highlights

- Passwords are hashed with bcrypt
- OTP is 4 digits, hashed in the database, valid for 5 minutes
- Maximum 5 wrong OTP attempts, 60-second cooldown on resend
- Login session lasts 7 days using an httpOnly cookie
- All requests are validated with Zod
- Protected routes use an auth middleware

## API endpoints

| Method | Route | Description |
|---|---|---|
| POST | /api/auth/register | Create account and send OTP |
| POST | /api/auth/login | Check password and send OTP |
| POST | /api/auth/verify-otp | Verify OTP and set auth cookie |
| POST | /api/auth/resend-otp | Send a new OTP |
| GET | /api/auth/check-auth | Get the logged-in user |
| POST | /api/auth/logout | Clear the auth cookie |

Notes endpoints will be added here as they are built.

## Folder structure

```
noteflow/
├── README.md
├── .gitignore
└── server/
    ├── index.js
    ├── package.json
    └── src/
        ├── app.js
        ├── config/
        │   └── db.js
        ├── controllers/
        │   └── auth.controller.js
        ├── middlewares/
        │   └── auth.middleware.js
        ├── models/
        │   └── user.model.js
        ├── routes/
        │   └── auth.routes.js
        ├── utils/
        │   ├── sendOtp.js
        │   └── setAuthCookie.js
        └── validators/
            └── auth.validator.js
```

A `client/` folder for the frontend will be added later.

## Run locally

1. Clone the repo and go to the server folder

       cd noteflow/server

2. Install packages

       npm install

3. Create a `.env` file in `server/`

       PORT=3000
       MONGO_URI=your_mongodb_connection_string
       JWT_SECRET=your_long_random_secret
       EMAIL_USER=your_email
       EMAIL_PASS=your_email_app_password

4. Start the server

       npm run dev

## Author

Tanishq Shrivastava