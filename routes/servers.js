/**
 * ThePibes — Game Servers Routes
 */
const express = require('express');
const db = require('../services/db');
const storage = require('../services/storage');
const upload = require('../middleware/upload');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const router = express.Router();

// GET /api/servers — List active servers
router.get('/', async (req, res) => {
  try {
    const servers = await db.select('game_servers', 'is_active = 1', [], 'ORDER BY added_at DESC');
    res.json({ servers: Array.isArray(servers) ? servers : servers.data || [] });
  } catch (err) {
    res.status(500).json({ error: 'Error obteniendo servidores.' });
  }
});

// GET /api/servers/:id — Server detail
router.get('/:id', async (req, res) => {
  try {
    const server = await db.selectOne('game_servers', 'id = ?', [req.params.id]);
    if (!server) return res.status(404).json({ error: 'Servidor no encontrado.' });
    res.json({ server });
  } catch (err) {
    res.status(500).json({ error: 'Error obteniendo servidor.' });
  }
});

// POST /api/servers — Create server (admin only)
router.post('/', requireAdmin, upload.single('icon'), async (req, res) => {
  try {
    const { game_name, description, connection_host, connection_port, connection_extra, steps_to_connect, max_players } = req.body;
    let gameIcon = null;
    if (req.file) {
      const result = await storage.uploadFile(req.file.buffer, req.file.originalname, req.file.mimetype);
      const files = Array.isArray(result) ? result : result.data || result.files || [result];
      if (files.length > 0) gameIcon = storage.getFileUrl(files[0].id || files[0].file_id);
    }

    await db.insert('game_servers', {
      game_name, description, connection_host,
      connection_port: connection_port || 0,
      connection_extra, steps_to_connect,
      max_players: max_players || 0,
      game_icon: gameIcon,
      added_by: req.session.userId
    });

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Error creando servidor.' });
  }
});

// PUT /api/servers/:id — Update server (admin)
router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const data = {};
    const fields = ['game_name', 'description', 'connection_host', 'connection_port',
                    'connection_extra', 'steps_to_connect', 'max_players', 'current_players', 'is_active'];
    fields.forEach(f => { if (req.body[f] !== undefined) data[f] = req.body[f]; });
    if (Object.keys(data).length > 0) await db.update('game_servers', data, 'id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Error actualizando servidor.' });
  }
});

// DELETE /api/servers/:id — Delete server (admin)
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await db.delete('game_servers', 'id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Error eliminando servidor.' });
  }
});

// --- SERVER REQUESTS ---

// GET /api/servers/requests/list — List requests
router.get('/requests/list', requireAuth, async (req, res) => {
  try {
    const sql = `SELECT sr.*, u.username FROM server_requests sr JOIN users u ON sr.user_id = u.id ORDER BY sr.created_at DESC`;
    const requests = await db.query(sql);
    res.json({ requests: Array.isArray(requests) ? requests : requests.data || [] });
  } catch (err) {
    res.status(500).json({ error: 'Error obteniendo solicitudes.' });
  }
});

// POST /api/servers/requests — Create request
router.post('/requests', requireAuth, async (req, res) => {
  try {
    const { game_name, description, reason } = req.body;
    if (!game_name) return res.status(400).json({ error: 'Nombre del juego obligatorio.' });
    await db.insert('server_requests', {
      user_id: req.session.userId, game_name, description, reason
    });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Error creando solicitud.' });
  }
});

// PUT /api/servers/requests/:id — Resolve request (admin)
router.put('/requests/:id', requireAdmin, async (req, res) => {
  try {
    const { status, admin_note } = req.body;
    await db.update('server_requests', {
      status, admin_note, resolved_at: new Date().toISOString().slice(0, 19).replace('T', ' '),
      resolved_by: req.session.userId
    }, 'id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Error resolviendo solicitud.' });
  }
});

module.exports = router;
