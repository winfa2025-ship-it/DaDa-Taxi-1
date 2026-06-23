const express = require('express');
const router = express.Router();

// Simple JWT-like token generation (use jsonwebtoken in production)
function generateToken(user) {
    const payload = Buffer.from(JSON.stringify({
        id: user.id,
        email: user.email,
        exp: Date.now() + 86400000 // 24h
    })).toString('base64');
    return `dada_${payload}`;
}

function verifyToken(token) {
    if (!token || !token.startsWith('dada_')) return null;
    try {
        const payload = JSON.parse(Buffer.from(token.replace('dada_', ''), 'base64').toString());
        if (payload.exp < Date.now()) return null;
        return payload;
    } catch {
        return null;
    }
}

// In-memory user store (replace with database in production)
const users = {};

// POST /api/auth/register
router.post('/register', (req, res) => {
    const { name, email, phone, password, inviteCode } = req.body;

    if (!name || !email || !phone || !password) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    if (users[email]) {
        return res.status(409).json({ error: 'Email already registered' });
    }

    const isVIP = inviteCode === process.env.VIP_INVITE_CODE;

    const user = {
        id: `user_${Date.now()}`,
        name,
        email,
        phone,
        password: Buffer.from(password).toString('base64'), // Use bcrypt in production!
        isVIP,
        subscribed: isVIP,
        subscriptionExpiry: isVIP ? '9999-12-31' : null,
        kycVerified: false,
        createdAt: new Date().toISOString()
    };

    users[email] = user;

    const token = generateToken(user);

    res.json({
        success: true,
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            isVIP: user.isVIP,
            subscribed: user.subscribed,
            kycVerified: user.kycVerified
        }
    });
});

// POST /api/auth/login
router.post('/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = users[email];
    if (!user || user.password !== Buffer.from(password).toString('base64')) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check subscription status
    if (!user.isVIP && user.subscriptionExpiry) {
        user.subscribed = new Date(user.subscriptionExpiry) > new Date();
    }

    const token = generateToken(user);

    res.json({
        success: true,
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            isVIP: user.isVIP,
            subscribed: user.subscribed,
            kycVerified: user.kycVerified
        }
    });
});

// POST /api/auth/google
router.post('/google', (req, res) => {
    const { googleToken, email, name } = req.body;

    // In production, verify googleToken with Google OAuth API
    let user = users[email];
    if (!user) {
        user = {
            id: `user_${Date.now()}`,
            name: name || email.split('@')[0],
            email,
            phone: '',
            password: '',
            isVIP: false,
            subscribed: false,
            subscriptionExpiry: null,
            kycVerified: false,
            googleAuth: true,
            createdAt: new Date().toISOString()
        };
        users[email] = user;
    }

    const token = generateToken(user);

    res.json({
        success: true,
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            isVIP: user.isVIP,
            subscribed: user.subscribed,
            kycVerified: user.kycVerified
        }
    });
});

// GET /api/auth/me
router.get('/me', (req, res) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const decoded = verifyToken(token);
    if (!decoded) {
        return res.status(401).json({ error: 'Invalid or expired token' });
    }

    const user = Object.values(users).find(u => u.id === decoded.id);
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }

    res.json({
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        isVIP: user.isVIP,
        subscribed: user.subscribed,
        kycVerified: user.kycVerified
    });
});

module.exports = router;
