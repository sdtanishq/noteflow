# noteflow client

The web app for noteflow, built with React, Vite and Tailwind CSS.

## Setup

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. The [server](../server/README.md) must be running on `http://localhost:3000`. The client needs no `.env` file.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run lint` | Check the code |

## Pages

| Route | Page |
| --- | --- |
| `/login` | Log in, sign up and forgot password |
| `/` | All notes, with search and filters |
| `/:id` | A single note |
| `/shared/:token` | Public shared note |
| `/reset-password/:token` | Choose a new password |
| `/change-email/:token` | Choose a new email |

## Structure

```text
client/
├── public/               static files
├── src/
│   ├── auth/             login, sign up and email links
│   ├── components/       header, dialogs and shared UI
│   ├── notes/            note screens and data
│   ├── api.js            connection to the server
│   ├── App.jsx           routes and screen state
│   ├── compressAvatar.js resizes profile photos
│   ├── index.css         theme colors
│   └── main.jsx          app entry point
├── index.html
├── vercel.json           forwards /api to the server
└── vite.config.js
```

## Deployment

Deploy this folder to Vercel. Change the `/api` destination in `vercel.json` to your own server address.
