# NoteFlow
 
NoteFlow is a full-stack note-taking application with secure email-OTP authentication, image attachments, and AI-powered note enhancement. This repository contains the REST API (`server/`) and, in a later phase, the React client (`client/`).
 
The backend is built with Node.js, Express 5, and MongoDB, and follows a layered structure (routes, controllers, validators, middlewares, utilities) so each concern stays small and testable.
 
---
 
## Table of Contents
 
1. [Features](#features)
2. [Tech Stack](#tech-stack)
3. [Architecture](#architecture)
4. [Security](#security)
5. [Image Handling](#image-handling)
6. [AI Enhancement](#ai-enhancement)
7. [API Reference](#api-reference)
8. [Environment Variables](#environment-variables)
9. [Getting Started](#getting-started)
10. [Project Structure](#project-structure)
11. [Testing](#testing)
12. [Roadmap](#roadmap)
13. [Author](#author)
 
---
 
## Features
 
| # | Feature | Description | Status |
|---|---------|-------------|--------|
| 1 | Authentication System | Registration and login with email OTP verification, JWT sessions in httpOnly cookies, OTP resend with cooldown, and logout | Available |
| 2 | CRUD with Pagination | Create, read, update, and delete personal notes, with page-based listing (newest first) | Available |
| 3 | Image Upload and Resize | Upload one image per note, validated and compressed with Sharp, stored on ImageKit | Available |
| 4 | Enhance with AI | Improve a note's spelling, grammar, and clarity using Google AI Studio (Gemini), returned as a suggestion the user can accept or discard | Available |
| 5 | Read-only Note Sharing | Share a single note through a link that lets others view it but not edit it | Planned |
| 6 | PDF Download | Export a note as a PDF document using PDFKit | Planned |
 
Features 5 and 6 are part of the product plan and are not implemented yet. Additional features may be added over time.
 
---
 
## Tech Stack
 
| Layer | Technology | Purpose |
|-------|------------|---------|
| Runtime | Node.js | JavaScript runtime |
| Framework | Express 5 | HTTP server and routing |
| Database | MongoDB with Mongoose 9 | Data storage and schema modelling |
| Validation | Zod 4 | Request and AI-output validation |
| Authentication | jsonwebtoken, bcrypt, cookie-parser | Sessions and password/OTP hashing |
| Email | Nodemailer | OTP delivery |
| File Upload | Multer (memory storage) | Multipart parsing |
| Image Processing | Sharp | Validation, resizing, and compression |
| Image Storage | ImageKit (`@imagekit/nodejs`) | CDN-backed image hosting |
| AI | Google AI Studio via `@google/genai` (Gemini) | Note enhancement |
| Configuration | dotenv | Environment variables |
| Development | nodemon | Auto-restart on file change |
 
Planned: React (client), Axios, React Router, PDFKit, express-rate-limit.
 
---
 
## Architecture
 
The API uses a layered design. Each request passes through the same pipeline:
 
```
Client request
   |
   v
Route  ->  Middleware (auth, upload)  ->  Controller  ->  Validator (Zod)
                                              |
                                              v
                                   Model / Utility (Mongoose, Sharp, ImageKit, Gemini)
                                              |
                                              v
                                          JSON response
```
 
- **Routes** map an HTTP method and path to middleware and a controller.
- **Middlewares** handle cross-cutting work: authentication and file upload.
- **Controllers** contain the request logic and return the HTTP response.
- **Validators** define Zod schemas; invalid input returns `400` with the first error message.
- **Models** define the MongoDB schemas and indexes.
- **Utilities** wrap external services and shared helpers (email, image processing, ImageKit, Gemini, auth cookie).
 
Backend API routes (under `/api`) are separate from the frontend pages (React Router), which will be documented when the client is built.
 
---
 
## Security
 
- **Password and OTP hashing:** passwords and OTPs are hashed with bcrypt. OTPs are never stored in plain text.
- **OTP protection:** 4-digit OTP, valid for 5 minutes, limited to 5 wrong attempts, with a 60-second resend cooldown. The OTP is generated with Node's built-in `crypto` module.
- **No account enumeration on resend:** the resend endpoint always returns `200` with the same message, regardless of whether the email exists.
- **Session cookies:** the JWT (7-day expiry, payload `{ id }`) is stored in an httpOnly cookie, so client-side JavaScript cannot read it. In production the cookie is `secure` with `sameSite: 'none'`; in development it uses `sameSite: 'lax'`.
- **Data isolation:** every note query is filtered by the authenticated user (`user: req.userId`). A note owned by another user returns `404`, the same as a missing note, so its existence is not revealed.
- **Input validation:** all request bodies are validated with Zod. Emails are trimmed and lowercased. Invalid ObjectIds return `400`.
- **Upload restrictions:** only JPG, PNG, and WEBP files up to 10 MB are accepted. Files are decoded with Sharp, so fake images with a spoofed extension are rejected.
- **AI safety:** note text is passed to the model as data, and the system instruction tells it never to follow instructions found inside a note. The AI output is validated with Zod before it is returned.
- **Secrets:** all keys and credentials are read from environment variables. `.env` is excluded from version control.
 
---
 
## Image Handling
 
Images are processed in memory and never written to local disk.
 
1. Multer receives the file in memory (10 MB limit, JPG/PNG/WEBP only).
2. Sharp reads the metadata first. If the file is not a real image, the API returns `400 Invalid image file`.
3. If the file is 500 KB or smaller, it is kept unchanged.
4. Larger images are decoded once, auto-rotated, resized to a maximum width of 1600 px, flattened, and converted to JPEG at quality 75. If the result is still over 500 KB, quality and width are lowered in small steps.
5. The processed buffer is uploaded to ImageKit (folder `/noteflow`). The note stores `imageUrl` and `imageFileId`.
 
On update, a new image replaces the old one, `removeImage=true` clears it, and sending neither keeps it. The old ImageKit file is deleted only after the note is saved successfully. When a note is deleted, its ImageKit file is deleted as well. Failures to delete from ImageKit are logged and do not fail the request.
 
---
 
## AI Enhancement
 
`POST /api/notes/enhance` improves a note using Google AI Studio (Gemini) through the `@google/genai` SDK.
 
- The endpoint **does not save anything**. It returns a suggestion, and the client decides whether to apply it (Accept) or ignore it (Discard).
- The model fixes spelling and grammar and improves clarity while keeping the original meaning, language, and tone. It does not add new facts.
- The model is asked to return JSON (`responseMimeType: 'application/json'`) with a low temperature (0.3) for consistent edits.
- The response is validated with Zod. The title is limited to 100 characters, and an empty title stays empty.
- The model name is configured with `GEMINI_MODEL`, so it can be changed without code changes.
- If the AI call fails or returns invalid output, the API responds with `502` and the message `AI enhancement failed, please try again`.
 
---
 
## API Reference
 
Base URL (local): `http://localhost:<PORT>`
 
Authentication uses an httpOnly cookie named `token`. Clients must send credentials with each request (for Axios: `withCredentials: true`).
 
### Health
 
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/status` | No | Returns `{ "message": "NoteFlow API is running" }` |
 
### Authentication: `/api/auth`
 
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Create an account (`name`, `email`, `password`) and send an OTP |
| POST | `/api/auth/login` | No | Check credentials (`email`, `password`) and send an OTP |
| POST | `/api/auth/verify-otp` | No | Verify the OTP (`email`, `otp`) and set the session cookie |
| POST | `/api/auth/resend-otp` | No | Send a new OTP (60-second cooldown) |
| GET | `/api/auth/check-auth` | Yes | Returns `200` if the session is valid, `401` otherwise |
| POST | `/api/auth/logout` | No | Clears the session cookie |
 
### Notes: `/api/notes`
 
All note endpoints require authentication and only return the signed-in user's data.
 
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/notes` | Create a note. Multipart form-data or JSON: `title` (required, max 100), `description` (max 10000), optional `image` |
| GET | `/api/notes?page=1&limit=20` | List notes, newest first. Default limit 20, maximum 50 |
| PUT | `/api/notes/:id` | Update a note. Fields: `title`, `description`, optional `image`, optional `removeImage` |
| DELETE | `/api/notes/:id` | Delete a note and its image |
| POST | `/api/notes/enhance` | AI enhancement. JSON body: `title` (optional, max 100), `description` (required, max 10000). Does not save |
 
**List response**
 
```json
{
  "notes": [],
  "page": 1,
  "total": 0,
  "hasMore": false
}
```
 
**Enhance response**
 
```json
{
  "message": "Note enhanced successfully",
  "enhanced": {
    "title": "Shopping list",
    "description": "Buy milk, eggs, and bread tomorrow. Do not forget the charger."
  }
}
```
 
### Common error responses
 
| Status | When | Example message |
|--------|------|-----------------|
| 400 | Validation failure, invalid id, invalid image | `Invalid note id` |
| 401 | Missing or invalid session | `Unauthorized` |
| 404 | Note missing or owned by another user | `Note not found` |
| 502 | AI service failed | `AI enhancement failed, please try again` |
| 500 | Unexpected server error | `Server error` |
 
---
 
## Environment Variables
 
Create `server/.env`:
 
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
EMAIL_USER=your_email_address
EMAIL_PASS=your_email_app_password
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
GEMINI_API_KEY=your_google_ai_studio_key
GEMINI_MODEL=your_gemini_model_name
NODE_ENV=development
```
 
| Variable | Description |
|----------|-------------|
| `PORT` | Port the server listens on |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign session tokens |
| `EMAIL_USER`, `EMAIL_PASS` | SMTP credentials used by Nodemailer |
| `IMAGEKIT_PRIVATE_KEY` | ImageKit private key |
| `GEMINI_API_KEY` | API key from Google AI Studio |
| `GEMINI_MODEL` | Gemini model name (see the Gemini API models page) |
| `NODE_ENV` | Set to `production` when deployed |
 
Never commit `.env` to version control.
 
---
 
## Getting Started
 
### Prerequisites
 
- Node.js (current LTS)
- A MongoDB database (local or MongoDB Atlas)
- An ImageKit account
- A Google AI Studio API key
 
### Installation
 
```powershell
git clone https://github.com/sdtanishq/noteflow.git
cd noteflow/server
npm install
```
 
Create the `.env` file as described above, then start the server:
 
```powershell
npm run dev
```
 
The API runs at `http://localhost:<PORT>`. Check it with `GET /api/status`.
 
In development, the OTP is printed in the server terminal instead of being emailed.
 
---
 
## Project Structure
 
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
        │   ├── enhanceNote.js
        │   ├── imagekit.js
        │   ├── processImage.js
        │   ├── sendOtp.js
        │   └── setAuthCookie.js
        └── validators/
            ├── auth.validator.js
            └── note.validator.js
```
 
---
 
## Testing
 
The API is tested manually with Thunder Client (VS Code). Covered scenarios include:
 
- **Authentication:** register, login, OTP verification, wrong and expired OTP, attempt limit, resend cooldown, session check, logout.
- **Notes:** create with and without an image, pagination, update (replace, keep, and remove image), delete, invalid id, and access to another user's note.
- **Images:** oversized files, unsupported types, and fake image files.
- **AI enhancement:** normal enhancement, description-only input, missing or whitespace description, over-length title and description, prompt-injection text, invalid API key (the server must stay up and return `502`), no session cookie (`401`), and confirmation that saved notes are unchanged.
 
---
 
## Roadmap
 
**In progress**
 
- Rate limiting on the AI endpoint, to protect API quota (`express-rate-limit`)
 
**Planned features**
 
- Read-only note sharing through a link
- PDF export of a note with PDFKit
 
**Planned work**
 
- React client (signup, login, OTP verification, and the notes dashboard), using Axios and React Router
- Production-ready email delivery (Ethereal for testing, Brevo for production)
- CORS configured with credentials and a specific origin
- Deployment: client on Vercel, API on Render
 
---
 
## Author
 
**Tanishq Shrivastava**
 
- GitHub: [github.com/sdtanishq](https://github.com/sdtanishq)
- LinkedIn: [linkedin.com/in/sdtanishq](https://www.linkedin.com/in/sdtanishq/)
 