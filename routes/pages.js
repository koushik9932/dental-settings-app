const express = require('express');
const { db } = require('../db/database');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();

router.get('/', async (req, res) => {
    try { res.json(await db.pages.find({}).sort({ sort_order: 1 })); } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/:id', async (req, res) => {
    try {
        const page = await db.pages.findOne({ _id: req.params.id });
        if (!page) return res.status(404).json({ error: 'Page not found' });
        res.json(page);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/', authMiddleware, async (req, res) => {
    try {
        const { title, slug, content, meta_title, meta_description, status, section_data, sort_order } = req.body;
        const doc = await db.pages.insert({ title, slug: slug || title.toLowerCase().replace(/\s+/g, '-'), content: content || '', meta_title: meta_title || title, meta_description: meta_description || '', status: status || 'draft', section_data: section_data || '{}', sort_order: sort_order || 0, created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
        res.json({ id: doc._id, message: 'Page created' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const { title, slug, content, meta_title, meta_description, status, section_data, sort_order } = req.body;
        await db.pages.update({ _id: req.params.id }, { $set: { title, slug, content, meta_title, meta_description, status, section_data: section_data || '{}', sort_order: sort_order || 0, updated_at: new Date().toISOString() } });
        res.json({ message: 'Page updated' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/:id', authMiddleware, async (req, res) => {
    try { await db.pages.remove({ _id: req.params.id }); res.json({ message: 'Page deleted' }); } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
