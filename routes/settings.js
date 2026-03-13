const express = require('express');
const { db } = require('../db/database');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const rows = await db.settings.find({});
        const settings = {};
        rows.forEach(r => settings[r.key] = r.value);
        res.json(settings);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put('/', authMiddleware, async (req, res) => {
    try {
        const entries = Object.entries(req.body);
        for (const [key, value] of entries) {
            const existing = await db.settings.findOne({ key });
            if (existing) await db.settings.update({ key }, { $set: { value: String(value), updated_at: new Date().toISOString() } });
            else await db.settings.insert({ key, value: String(value), updated_at: new Date().toISOString() });
        }
        res.json({ message: 'Settings updated' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/navigation', async (req, res) => {
    try { res.json(await db.navigation.find({}).sort({ sort_order: 1 })); } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put('/navigation', authMiddleware, async (req, res) => {
    try {
        await db.navigation.remove({}, { multi: true });
        const { items } = req.body;
        if (items && Array.isArray(items)) {
            for (let i = 0; i < items.length; i++) {
                await db.navigation.insert({ label: items[i].label, url: items[i].url, sort_order: i + 1, visible: items[i].visible !== false ? 1 : 0 });
            }
        }
        res.json({ message: 'Navigation updated' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/stats', authMiddleware, async (req, res) => {
    try {
        res.json({
            pages: await db.pages.count({}),
            posts: await db.posts.count({}),
            services: await db.services.count({}),
            packages: await db.packages.count({}),
            testimonials: await db.testimonials.count({}),
            media: await db.media.count({}),
            forms: await db.forms.count({ status: 'new' }),
            bookings: await db.bookings.count({ status: 'pending' }),
            totalBookings: await db.bookings.count({}),
            totalForms: await db.forms.count({})
        });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
