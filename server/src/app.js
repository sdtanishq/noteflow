const express = require('express');
const cookieParser = require('cookie-parser')
const authRoutes = require('./routes/auth.routes');
const noteRoutes = require('./routes/note.routes');
const shareRoutes = require('./routes/share.routes');

const app = express();
app.set('trust proxy', 1);
app.use(express.json());
app.use(cookieParser());

app.get('/api/status', (req, res) => {
    res.status(200).json({
        message: 'NoteFlow API is running'
    });
});

app.use('/api/auth/', authRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/share', shareRoutes)

module.exports = app;