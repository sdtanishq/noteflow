# noteflow

[![noteflow dashboard](./noteflow.png)](https://noteflow-ts.vercel.app/)

An AI-powered notes app. Write a note, attach an image, and let AI tidy up the wording.

## Features

- Create, edit, pin, search and delete notes, with optional images
- Tabs for image, text, pinned and shared notes, with quick counts
- Improve spelling and clarity with Gemini, with one-click undo
- Share a read-only link, or download a note as a PDF in light or dark mode
- Sign in with a password and an emailed code
- Reset your password, change your email and set a profile photo
- Delete your account and all its data, confirmed by an emailed link
- Light and dark themes, on desktop and mobile
- About and Contact pages

## Tech stack

| Part | Tools |
| --- | --- |
| Client | React, Vite, Tailwind CSS, React Router, Axios |
| Server | Node.js, Express, MongoDB (Mongoose), Zod, JWT |
| Services | Gemini (AI), ImageKit (images), Brevo (email) |
| Hosting | Vercel (client), Render (server) |

## Quick start

You need Node.js (current LTS), a MongoDB database, and API keys for Gemini, ImageKit and Brevo.

First add `server/.env` as described in the [server guide](server/README.md), then start the API:

```bash
cd server
npm install
node index.js
```

In a second terminal, start the web app:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`.

## Project structure

```text
noteflow/
├── client/     React web app
└── server/     Express API
```

See the [client guide](client/README.md) and [server guide](server/README.md) for details.

## Author

**Tanishq Shrivastava**

[GitHub](https://github.com/sdtanishq) · [LinkedIn](https://www.linkedin.com/in/sdtanishq/)
