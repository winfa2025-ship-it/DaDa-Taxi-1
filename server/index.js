require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from parent directory (where index.html lives)
const staticDir = path.join(__dirname, '..');
app.use(express.static(staticDir));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/uber', require('./routes/uber'));
app.use('/api/stripe', require('./routes/stripe'));
app.use('/api/translate', require('./routes/translate'));

// Serve frontend (SPA fallback)
app.get('/{*path}', (req, res) => {
    res.sendFile(path.join(staticDir, 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚕 DaDa Taxi Server running on port ${PORT}`);
    console.log(`   http://localhost:${PORT}`);
});

module.exports = app;
