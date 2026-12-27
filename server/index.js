require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const mongoose = require('mongoose');
const routes = require('./src/routes');
const { handleError } = require('./src/middleware');

const app = express();
const port = process.env.PORT || 3000;

// Render sits behind a proxy, and rate limits need the visitor's real IP
app.set('trust proxy', 1);

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(require('compression')());
app.use(express.json());
app.use(cookieParser());
app.use(express.static('public'));

app.get('/api/status', (req, res) => res.json({ message: 'NoteFlow API is running' }));
app.use('/api', routes);
app.use(handleError);

const start = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }

    console.log('Connected to DB');
    app.listen(port, () => console.log(`Server is running on port ${port}`));
};

start();