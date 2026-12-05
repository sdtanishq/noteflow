# NoteFlow

**Write it down. Let AI make it better.**

NoteFlow is a full-stack notes application. Users sign up with email OTP verification, create notes with optional images, and (coming soon) let AI polish their writing. This repository currently contains the complete REST API; the React frontend is in progress.

## Status

| Area | Status |
|---|---|
| Authentication (email OTP) | Done |
| Notes CRUD with pagination | Done |
| Image upload, replace and remove | Done |
| AI note enhancement | In progress |
| React frontend | Planned |
| Deployment (Vercel + Render) | Planned |

## Features

- **Secure authentication:** register and login with email OTP verification, session kept in an httpOnly cookie
- **Notes CRUD:** create, read, update and delete your own notes
- **Pagination:** 20 notes per page with a `hasMore` flag for a "Show more" button
- **Optional images:** attach an image to a note, replace it, or remove it
- **Smart image handling:** images over 500 KB are compressed automatically before upload to ImageKit
- **AI enhancement (planned):** improve a note's description and title with one click

## Tech stack

| Layer | Technology |
|---|---|
| Runtime and framework | Node.js, Express 5 |
| Database | MongoDB, Mongoose 9 |
| Authentication | JWT (httpOnly cookie), bcrypt, cookie-parser |
| Validation | Zod 4 |
| Email | Nodemailer |
| Image handling | Multer (upload), Sharp (compression), ImageKit (storage and CDN) |
| Config and tooling | dotenv, Nodemon |

## Architecture

```
Request
  -> Route          (maps method + path to middleware and controller)
  -> Middleware     (auth check, image upload)
  -> Controller     (Zod validation, business logic)
  -> Model / Utils  (MongoDB, image processing, ImageKit)
  -> JSON response
```

- **Routes** only define the URL, middleware order and controller.
- **Controllers** validate input with Zod, run the logic and send the response.
- **Utils** hold reusable helpers: OTP sending, auth cookie, image compression and ImageKit upload/delete.
- **Validators** keep every Zod schema in one place per feature.

## Security

- Passwords are hashed with bcrypt
- OTPs are 4 digits, hashed in the database, expire after 5 minutes, allow 5 wrong attempts, and have a 60-second resend cooldown
- The JWT is stored in an httpOnly cookie (7-day session), with `secure` and `sameSite: 'none'` in production
- Resend OTP always returns the same message, so it never reveals whether an email exists
- Every notes query is filtered by the logged-in user's id, so users can only read, edit or delete their own notes. Someone else's note returns the same 404 as a missing one
- The note owner always comes from the verified cookie, never from the request body
- All input is validated with Zod, and note ids are checked before they reach the database
- Uploads accept only JPG, PNG and WEBP up to 10 MB, and files are verified to be real images

## Image handling

1. The image is received in memory (no files are written to disk)
2. Sharp checks that it is a real image
3. Images of 500 KB or less are uploaded unchanged
4. Larger images are resized to a maximum width of 1600 px and saved as JPEG at quality 75. If the result is still above 500 KB, quality and width are lowered step by step until it fits
5. The file is uploaded to ImageKit, and the image URL and ImageKit file ID are saved on the note
6. When a note is deleted, or its image is replaced or removed, the old image is deleted from ImageKit

Decoding the original photo only once keeps processing fast: a 5 MB, 7951x4992 photo is compressed in about 0.2 seconds.

## API reference

Base URL (local): `http://localhost:3000`

### Auth (`/api/auth`)

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | No | Create an account and send an OTP |
| POST | /api/auth/login | No | Check the password and send an OTP |
| POST | /api/auth/verify-otp | No | Verify the OTP and set the auth cookie |
| POST | /api/auth/resend-otp | No | Send a new OTP |
| GET | /api/auth/check-auth | Yes | Get the logged-in user |
| POST | /api/auth/logout | No | Clear the auth cookie |

**Register**
```json
{ "name": "Tanishq", "email": "you@example.com", "password": "your_password" }
```

**Verify OTP**
```json
{ "email": "you@example.com", "otp": "1234" }
```

### Notes (`/api/notes`, login required)

| Method | Route | Description |
|---|---|---|
| POST | /api/notes | Create a note (multipart form-data) |
| GET | /api/notes?page=1&limit=20 | Get your notes, newest first, paginated |
| PUT | /api/notes/:id | Update a note, replace or remove its image (multipart form-data) |
| DELETE | /api/notes/:id | Delete a note and its image |

**Create / Update note** (`multipart/form-data`)

| Field | Required | Notes |
|---|---|---|
| title | Yes | Up to 100 characters |
| description | No | Up to 10000 characters, defaults to empty |
| image | No | JPG, PNG or WEBP, up to 10 MB |
| removeImage | No (update only) | `true` removes the current image. A new `image` takes priority |

On update, sending neither `image` nor `removeImage` keeps the current image.

**Get notes response**
```json
{
  "notes": [
    {
      "_id": "6650f1c2a1b2c3d4e5f6a7b8",
      "title": "My first note",
      "description": "Hello",
      "imageUrl": "https://ik.imagekit.io/your_id/noteflow/note-123.jpg",
      "imageFileId": "abc123",
      "user": "6650f0aaa1b2c3d4e5f6a7b1",
      "createdAt": "2025-01-01T10:00:00.000Z",
      "updatedAt": "2025-01-01T10:00:00.000Z"
    }
  ],
  "page": 1,
  "total": 1,
  "hasMore": false
}
```

### Other

| Method | Route | Description |
|---|---|---|
| GET | /api/status | Check that the API is running |

### Status codes

| Code | Meaning |
|---|---|
| 200 / 201 | Success / created |
| 400 | Validation failed, invalid note id, or invalid image |
| 401 | Not logged in, or wrong credentials |
| 404 | Note not found (or it belongs to another user) |
| 409 | Email already registered |
| 429 | Too many wrong OTP attempts |
| 500 | Server error |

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
        │   ├── auth.middleware.js
        │   └── upload.middleware.js
        ├── models/
        │   ├── user.model.js
        │   └── note.model.js
        ├── routes/
        │   ├── auth.routes.js
        │   └── note.routes.js
        ├── utils/
        │   ├── imagekit.js
        │   ├── processImage.js
        │   ├── sendOtp.js
        │   └── setAuthCookie.js
        └── validators/
            ├── auth.validator.js
            └── note.validator.js
```

A `client/` folder for the React frontend will be added later.

## Run locally

**Requirements:** Node.js 20 or newer, a MongoDB database (local or Atlas), and a free ImageKit account.

1. Clone the repo and go to the server folder

       git clone https://github.com/your-username/noteflow.git
       cd noteflow/server

2. Install packages

       npm install

3. Create a `.env` file in `server/`

       PORT=3000
       MONGO_URI=your_mongodb_connection_string
       JWT_SECRET=your_long_random_secret
       EMAIL_USER=your_email
       EMAIL_PASS=your_email_app_password
       IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key

4. Start the server

       npm run dev

In development the OTP is also printed in the terminal, so you can test without real email.

## Testing

The API is tested manually with Thunder Client. After `verify-otp` succeeds, the auth cookie is stored and sent automatically on protected routes. Image routes use the **Form** body type with an `image` file field.

## Roadmap

- [ ] AI enhancement endpoint for note description and title
- [ ] React frontend: signup, login, OTP verification, notes dashboard with create form, notes list and "Show more"
- [ ] CORS with credentials for the deployed frontend
- [ ] Deployment: Vercel (frontend) and Render (backend)
- [ ] Rate limiting and security headers

## Author

**Tanishq Shrivastava**

GitHub: [sdtanishq](https://github.com/sdtanishq) | LinkedIn: [sdtanishq](https://www.linkedin.com/in/sdtanishq/)