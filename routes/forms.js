const express = require('express');
const { db } = require('../db/database');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();

router.post('/', async (req, res) => {
    try {
        const { form_type, name, phone, email, message } = req.body;
        const doc = await db.forms.insert({ form_type: form_type || 'contact', name: name || '', phone: phone || '', email: email || '', message: message || '', status: 'new', created_at: new Date().toISOString() });
        res.json({ id: doc._id, message: 'Form submitted successfully' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});
router.get('/', authMiddleware, async (req, res) => {
    try { res.json(await db.forms.find({}).sort({ created_at: -1 })); } catch (e) { res.status(500).json({ error: e.message }); }
});
router.put('/:id', authMiddleware, async (req, res) => {
    try { await db.forms.update({ _id: req.params.id }, { $set: { status: req.body.status } }); res.json({ message: 'Updated' }); } catch (e) { res.status(500).json({ error: e.message }); }
});
router.delete('/:id', authMiddleware, async (req, res) => {
    try { await db.forms.remove({ _id: req.params.id }); res.json({ message: 'Deleted' }); } catch (e) { res.status(500).json({ error: e.message }); }
});
module.exports = router;
