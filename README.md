# NoteFlow

**Write it down. Let AI make it better.**

NoteFlow is a notes app where you sign up securely, write notes with optional images, and let AI polish your title and description.

## Status

- Backend authentication: done
- Notes CRUD with pagination: done
- Image upload and AI enhancement: in progress
- Frontend: coming soon

## Features

- [x] **Authentication**: register and login with email OTP verification
- [x] **Notes CRUD**: create, read, update and delete your own notes
- [x] **Pagination**: loads 20 notes at a time, with a "Show more" button for the next 20
- [ ] **Image upload**: add an optional image to a note (title and description only also work)
- [ ] **AI enhancement**: improve a note's description (and title) with one click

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

## Notes highlights

- Every notes route is protected and filtered by the logged-in user, so users can only read, edit or delete their own notes
- Title is required (max 100 characters), description is optional (max 10000 characters)
- Notes are returned newest first
- Pagination uses `page` and `limit` query params (default 20 per page, max 50)
- The list response includes `hasMore`, so the frontend knows when to hide the "Show more" button
- Invalid note ids return 400, and notes that don't exist or belong to someone else return 404

## API endpoints

### Auth (`/api/auth`)

| Method | Route | Description |
|---|---|---|
| POST | /api/auth/register | Create account and send OTP |
| POST | /api/auth/login | Check password and send OTP |
| POST | /api/auth/verify-otp | Verify OTP and set auth cookie |
| POST | /api/auth/resend-otp | Send a new OTP |
| GET | /api/auth/check-auth | Get the logged-in user |
| POST | /api/auth/logout | Clear the auth cookie |

### Notes (`/api/notes`, login required)

| Method | Route | Description |
|---|---|---|
| POST | /api/notes | Create a note (`title`, `description`) |
| GET | /api/notes?page=1&limit=20 | Get your notes, paginated |
| PUT | /api/notes/:id | Update a note's title and description |
| DELETE | /api/notes/:id | Delete a note |

### Other

| Method | Route | Description |
|---|---|---|
| GET | /api/status | Check that the API is running |

Example response from `GET /api/notes?page=1&limit=20`:

```json
{
  "notes": [],
  "page": 1,
  "total": 0,
  "hasMore": false
}
```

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
        │   ├── auth.controller.js
        │   └── note.controller.js
        ├── middlewares/
        │   └── auth.middleware.js
        ├── models/
        │   ├── user.model.js
        │   └── note.model.js
        ├── routes/
        │   ├── auth.routes.js
        │   └── note.routes.js
        ├── utils/
        │   ├── sendOtp.js
        │   └── setAuthCookie.js
        └── validators/
            ├── auth.validator.js
            └── note.validator.js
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