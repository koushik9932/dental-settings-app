const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../db/database');
const { authMiddleware, JWT_SECRET } = require('../middleware/auth');
const router = express.Router();

router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) return res.status(400).json({ error: 'Username and password required' });
        const user = await db.users.findOne({ username });
        if (!user || !bcrypt.compareSync(password, user.password_hash)) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        const token = jwt.sign({ id: user._id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
        res.json({ token, user: { id: user._id, username: user.username, role: user.role } });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/me', authMiddleware, (req, res) => {
    res.json({ user: req.user });
});

router.post('/change-password', authMiddleware, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword) return res.status(400).json({ error: 'Both passwords required' });
        const user = await db.users.findOne({ _id: req.user.id });
        if (!bcrypt.compareSync(currentPassword, user.password_hash)) {
            return res.status(401).json({ error: 'Current password is incorrect' });
        }
        const hash = bcrypt.hashSync(newPassword, 10);
        await db.users.update({ _id: req.user.id }, { $set: { password_hash: hash } });
        res.json({ message: 'Password changed successfully' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
