# noteflow server

The REST API for noteflow, built with Node.js, Express and MongoDB.

## Setup

```bash
npm install
node index.js
```

The API runs on `http://localhost:3000`. Before starting it, create a `.env` file in this folder:

```env
MONGO_URI=
JWT_SECRET=
CLIENT_URL=http://localhost:5173

# AI key and model name
AI_API_KEY=
AI_MODEL=

IMAGEKIT_PRIVATE_KEY=

BREVO_API_KEY=
EMAIL_FROM=
```

`PORT` is optional. Set `NODE_ENV=production` when deployed, which secures the login cookie and stops codes and links being logged.

## API

All routes start with `/api`. `GET /api/status` checks that the server is running.

### Auth (`/api/auth`)

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/check-signup` | Check sign-up details |
| POST | `/register` | Create an account and email a code |
| POST | `/login` | Check the password and email a code |
| POST | `/verify-otp` | Verify the code and log in |
| POST | `/resend-otp` | Send a new code |
| POST | `/logout` | Log out |
| GET | `/check-auth` 🔒 | Get the current user |
| PUT | `/avatar` 🔒 | Upload a profile photo |
| PUT | `/profile` 🔒 | Update name and photo |
| POST | `/forgot-password` | Email a password reset link |
| POST | `/reset-password` | Set a new password |
| POST | `/email-link` 🔒 | Email a change-email link |
| POST | `/change-email` | Set a new email |
| POST | `/delete-link` 🔒 | Email an account deletion link |
| GET | `/delete-account/:token` | Check a deletion link |
| POST | `/delete-account` | Delete the account and its data |

### Notes (`/api/notes`)

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/` 🔒 | List notes |
| POST | `/` 🔒 | Create a note |
| PUT | `/:id` 🔒 | Update a note |
| DELETE | `/:id` 🔒 | Delete a note |
| POST | `/enhance` 🔒 | Improve text with AI |
| POST, DELETE | `/:id/share` 🔒 | Start or stop sharing |
| POST, DELETE | `/:id/pin` 🔒 | Pin or unpin |
| GET | `/:id/pdf` 🔒 | Download as PDF, dark with `?theme=dark` |

`GET /api/share/:shareToken` returns a shared note without login. 🔒 means login is required.

## Structure

```text
server/
├── src/
│   ├── assets/           PDF fonts
│   ├── auth/             accounts and sessions
│   ├── models/           database schemas
│   ├── notes/            notes, sharing, AI and PDF
│   ├── services/         email and image storage
│   ├── middleware.js     login, uploads, validation and errors
│   ├── rateLimits.js     request limits
│   ├── routes.js         all API routes
│   └── schemas.js        request rules
└── index.js              app setup and database connection
```
