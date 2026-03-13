const express = require('express');
const { db } = require('../db/database');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();

router.post('/', async (req, res) => {
    try {
        const { patient_name, phone, email, reason, provider, preferred_date, preferred_time, notes } = req.body;
        const doc = await db.bookings.insert({ patient_name: patient_name || '', phone: phone || '', email: email || '', reason: reason || '', provider: provider || '', preferred_date: preferred_date || '', preferred_time: preferred_time || '', notes: notes || '', status: 'pending', admin_notes: '', created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
        res.json({ id: doc._id, message: 'Booking submitted! We will confirm shortly.' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});
router.get('/', authMiddleware, async (req, res) => {
    try { res.json(await db.bookings.find({}).sort({ created_at: -1 })); } catch (e) { res.status(500).json({ error: e.message }); }
});
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const { status, admin_notes } = req.body;
        await db.bookings.update({ _id: req.params.id }, { $set: { status, admin_notes: admin_notes || '', updated_at: new Date().toISOString() } });
        res.json({ message: 'Booking updated' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});
router.delete('/:id', authMiddleware, async (req, res) => {
    try { await db.bookings.remove({ _id: req.params.id }); res.json({ message: 'Deleted' }); } catch (e) { res.status(500).json({ error: e.message }); }
});
module.exports = router;
