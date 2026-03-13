const express = require('express');
const { db } = require('../db/database');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();

router.get('/', async (req, res) => {
    try { res.json(await db.testimonials.find({}).sort({ created_at: -1 })); } catch (e) { res.status(500).json({ error: e.message }); }
});
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { patient_name, rating, text, status } = req.body;
        const doc = await db.testimonials.insert({ patient_name, rating: rating || 5, text: text || '', status: status || 'published', created_at: new Date().toISOString() });
        res.json({ id: doc._id, message: 'Testimonial created' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const { patient_name, rating, text, status } = req.body;
        await db.testimonials.update({ _id: req.params.id }, { $set: { patient_name, rating, text, status } });
        res.json({ message: 'Testimonial updated' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});
router.delete('/:id', authMiddleware, async (req, res) => {
    try { await db.testimonials.remove({ _id: req.params.id }); res.json({ message: 'Testimonial deleted' }); } catch (e) { res.status(500).json({ error: e.message }); }
});
module.exports = router;
