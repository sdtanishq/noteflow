# NoteFlow API

A REST API for a note-taking application built with **Node.js, Express, and MongoDB**. NoteFlow supports user authentication, note management, image uploads, AI-powered note enhancement, PDF export, and public note sharing.

## Features

- **Authentication:** User registration, login, email OTP verification, and logout.
- **Note Management:** Create, view, update, and delete personal notes.
- **Image Uploads:** Upload and process note images using ImageKit and Sharp.
- **AI Enhancement:** Improve note titles and descriptions using Google Gemini.
- **PDF Export:** Generate downloadable PDF versions of notes.
- **Public Sharing:** Generate shareable links and revoke access when needed.
- **Pinned Notes:** Pin and unpin important notes.
- **Validation:** Validate request data using Zod.
- **Rate Limiting:** Apply request limits to sensitive endpoints.

## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express 5 | REST API framework |
| MongoDB | Database |
| Mongoose | MongoDB object modeling |
| JWT | Authentication |
| bcrypt | Password and OTP hashing |
| Zod | Request validation |
| ImageKit | Image storage |
| Sharp | Image processing |
| Google Gemini | AI-powered note enhancement |
| PDFKit | PDF generation |
| Nodemailer | Email delivery |

## Getting Started

### Prerequisites

- Node.js
- MongoDB database
- ImageKit account
- Google Gemini API key
- Email account configured for SMTP access

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd <project-folder>
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=3000
NODE_ENV=development

MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

EMAIL_USER=your_email_address
EMAIL_PASS=your_email_app_password

IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_gemini_model
```

Replace the placeholder values with your actual credentials. Never commit your `.env` file or expose API keys publicly.

### 4. Run the server

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

The API runs at:

```text
http://localhost:3000
```

Check the server status:

```http
GET /api/status
```

## API Routes

All routes use the `/api` base path.

### Authentication

Base path: `/api/auth`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/register` | Register a user |
| POST | `/login` | Login and request OTP |
| POST | `/verify-otp` | Verify email OTP |
| POST | `/resend-otp` | Resend verification OTP |
| GET | `/check-auth` | Get authenticated user |
| POST | `/logout` | Log out the user |

### Notes

Base path: `/api/notes`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/` | Create a note |
| GET | `/` | Get user's notes |
| PUT | `/:id` | Update a note |
| DELETE | `/:id` | Delete a note |
| POST | `/enhance` | Enhance note content using AI |
| POST | `/:id/share` | Generate a public share link |
| DELETE | `/:id/share` | Revoke a share link |
| GET | `/:id/pdf` | Download a note as PDF |
| POST | `/:id/pin` | Pin a note |
| DELETE | `/:id/pin` | Unpin a note |

### Public Sharing

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/share/:shareToken` | Retrieve a publicly shared note |

**Note:** Note-management routes require authentication. Authentication is handled through an HTTP-only cookie.

## Project Structure

```text
.
├── index.js
├── src/
│   ├── app.js
│   ├── assets/
│   │   └── fonts/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   └── validators/
├── .env
├── .gitignore
└── package.json
```

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server with Nodemon |
| `npm start` | Start the server |
| `npm test` | Tests are not configured yet |

## License

This project is currently listed under the ISC license in `package.json`.

## Author

**Tanishq Shrivastava**

- GitHub: [@sdtanishq](https://github.com/sdtanishq)
- LinkedIn: [Tanishq Shrivastava](https://www.linkedin.com/in/sdtanishq/)