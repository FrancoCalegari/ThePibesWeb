/**
 * ThePibes — Events Routes
 */
const express = require('express');
const db = require('../services/db');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const router = express.Router();

// GET /api/events — List events
router.get('/', async (req, res) => {
  try {
    const events = await db.query(
      `SELECT e.*, u.username FROM events e JOIN users u ON e.created_by = u.id ORDER BY e.event_date ASC`
    );
    res.json({ events: Array.isArray(events) ? events : events.data || [] });
  } catch (err) {
    res.status(500).json({ error: 'Error obteniendo eventos.' });
  }
});

// GET /api/events/upcoming — Upcoming events (next 30 days)
router.get('/upcoming', async (req, res) => {
  try {
    const events = await db.query(
      `SELECT e.*, u.username FROM events e JOIN users u ON e.created_by = u.id WHERE e.event_date >= CURDATE() AND e.event_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) ORDER BY e.event_date ASC`
    );
    res.json({ events: Array.isArray(events) ? events : events.data || [] });
  } catch (err) {
    res.status(500).json({ error: 'Error obteniendo eventos.' });
  }
});

// POST /api/events — Create event (admin)
router.post('/', requireAdmin, async (req, res) => {
  try {
    const { title, description, event_date, event_time, is_birthday, birthday_user_role } = req.body;
    if (!title || !event_date) return res.status(400).json({ error: 'Título y fecha son obligatorios.' });

    await db.insert('events', {
      title, description, event_date,
      event_time: event_time || null,
      created_by: req.session.userId,
      is_birthday: is_birthday ? 1 : 0,
      birthday_user_role: birthday_user_role || null
    });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Error creando evento.' });
  }
});

// PUT /api/events/:id — Update event (admin)
router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const data = {};
    const fields = ['title', 'description', 'event_date', 'event_time', 'is_birthday', 'birthday_user_role'];
    fields.forEach(f => { if (req.body[f] !== undefined) data[f] = req.body[f]; });
    if (Object.keys(data).length > 0) await db.update('events', data, 'id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Error actualizando evento.' });
  }
});

// DELETE /api/events/:id — Delete event (admin)
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await db.delete('events', 'id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Error eliminando evento.' });
  }
});

module.exports = router;
