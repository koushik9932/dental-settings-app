const express = require('express');
const { db } = require('../db/database');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();

router.get('/', async (req, res) => {
    try { res.json(await db.packages.find({}).sort({ sort_order: 1 })); } catch (e) { res.status(500).json({ error: e.message }); }
});
router.get('/:id', async (req, res) => {
    try { const p = await db.packages.findOne({ _id: req.params.id }); if (!p) return res.status(404).json({ error: 'Not found' }); res.json(p); } catch (e) { res.status(500).json({ error: e.message }); }
});
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { name, description, price, features, status, sort_order } = req.body;
        const doc = await db.packages.insert({ name, description: description || '', price: price || '', features: features || '[]', status: status || 'published', sort_order: sort_order || 0, created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
        res.json({ id: doc._id, message: 'Package created' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const { name, description, price, features, status, sort_order } = req.body;
        await db.packages.update({ _id: req.params.id }, { $set: { name, description, price, features, status, sort_order, updated_at: new Date().toISOString() } });
        res.json({ message: 'Package updated' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});
router.delete('/:id', authMiddleware, async (req, res) => {
    try { await db.packages.remove({ _id: req.params.id }); res.json({ message: 'Package deleted' }); } catch (e) { res.status(500).json({ error: e.message }); }
});
module.exports = router;
