const express = require('express');
const { db } = require('../db/database');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();

router.get('/', async (req, res) => {
    try { res.json(await db.services.find({}).sort({ sort_order: 1 })); } catch (e) { res.status(500).json({ error: e.message }); }
});
router.get('/:id', async (req, res) => {
    try {
        let svc = await db.services.findOne({ _id: req.params.id });
        if (!svc) svc = await db.services.findOne({ slug: req.params.id });
        if (!svc) return res.status(404).json({ error: 'Service not found' });
        res.json(svc);
    } catch (e) { res.status(500).json({ error: e.message }); }
});
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { name, slug, icon, short_description, content, key_points, extra_section, meta_title, meta_description, status, sort_order } = req.body;
        const doc = await db.services.insert({ name, slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), icon: icon || '🦷', short_description: short_description || '', content: content || '', key_points: key_points || '[]', extra_section: extra_section || '', meta_title: meta_title || name, meta_description: meta_description || '', status: status || 'published', sort_order: sort_order || 0, created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
        res.json({ id: doc._id, message: 'Service created' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const { name, slug, icon, short_description, content, key_points, extra_section, meta_title, meta_description, status, sort_order } = req.body;
        await db.services.update({ _id: req.params.id }, { $set: { name, slug, icon, short_description, content, key_points, extra_section, meta_title, meta_description, status, sort_order, updated_at: new Date().toISOString() } });
        res.json({ message: 'Service updated' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});
router.delete('/:id', authMiddleware, async (req, res) => {
    try { await db.services.remove({ _id: req.params.id }); res.json({ message: 'Service deleted' }); } catch (e) { res.status(500).json({ error: e.message }); }
});
module.exports = router;
