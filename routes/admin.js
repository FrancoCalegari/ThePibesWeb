/**
 * ThePibes — Admin Routes
 */
const express = require('express');
const db = require('../services/db');
const { requireAdmin } = require('../middleware/auth');
const config = require('../config');
const router = express.Router();

// All admin routes require admin role
router.use(requireAdmin);

// GET /api/admin/users — List all users with roles
router.get('/users', async (req, res) => {
  try {
    const users = await db.query(`SELECT id, username, email, profile_photo, created_at FROM users ORDER BY id`);
    const data = Array.isArray(users) ? users : users.data || [];

    for (const user of data) {
      const roles = await db.query(
        `SELECT r.id, r.name FROM user_roles ur JOIN roles r ON ur.role_id = r.id WHERE ur.user_id = ?`,
        [user.id]
      );
      user.roles = (Array.isArray(roles) ? roles : roles.data || []);
    }
    res.json({ users: data });
  } catch (err) {
    res.status(500).json({ error: 'Error listando usuarios.' });
  }
});

// POST /api/admin/users/:id/roles — Assign role
router.post('/users/:id/roles', async (req, res) => {
  try {
    const { role_name } = req.body;
    if (!config.ALL_ROLES.includes(role_name)) {
      return res.status(400).json({ error: 'Rol no válido.' });
    }

    // Check max roles
    const currentRoles = await db.query(
      `SELECT r.name FROM user_roles ur JOIN roles r ON ur.role_id = r.id WHERE ur.user_id = ?`,
      [req.params.id]
    );
    const roleList = (Array.isArray(currentRoles) ? currentRoles : currentRoles.data || []);
    if (roleList.length >= config.MAX_ROLES) {
      return res.status(400).json({ error: `Máximo ${config.MAX_ROLES} roles por usuario.` });
    }
    if (roleList.some(r => r.name === role_name)) {
      return res.status(409).json({ error: 'El usuario ya tiene ese rol.' });
    }

    const role = await db.selectOne('roles', 'name = ?', [role_name]);
    if (!role) return res.status(404).json({ error: 'Rol no encontrado en DB.' });

    await db.insert('user_roles', {
      user_id: parseInt(req.params.id),
      role_id: role.id,
      assigned_by: req.session.userId
    });

    // If it's a friend role, link the friend profile
    if (config.FRIEND_ROLES.includes(role_name)) {
      await db.update('friend_profiles', { user_id: parseInt(req.params.id) }, 'role_name = ?', [role_name]);
    }

    res.json({ success: true });
  } catch (err) {
    console.error('Assign role error:', err);
    res.status(500).json({ error: 'Error asignando rol.' });
  }
});

// DELETE /api/admin/users/:id/roles/:roleName — Remove role
router.delete('/users/:id/roles/:roleName', async (req, res) => {
  try {
    const role = await db.selectOne('roles', 'name = ?', [req.params.roleName]);
    if (!role) return res.status(404).json({ error: 'Rol no encontrado.' });

    await db.delete('user_roles', 'user_id = ? AND role_id = ?', [req.params.id, role.id]);

    // Unlink friend profile if needed
    if (config.FRIEND_ROLES.includes(req.params.roleName)) {
      await db.update('friend_profiles', { user_id: null }, 'role_name = ?', [req.params.roleName]);
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Error removiendo rol.' });
  }
});

const storage = require('../services/storage');
const upload = require('../middleware/upload');

// PUT /api/admin/friends/:role — Update friend profile
router.put('/friends/:role', upload.single('pose_image'), async (req, res) => {
  try {
    const data = {};
    const fields = ['display_name', 'short_description', 'full_bio', 'favorite_game', 'favorite_song', 'fun_fact'];
    fields.forEach(f => { if (req.body[f] !== undefined) data[f] = req.body[f]; });

    // Upload pose image if provided
    if (req.file) {
      const result = await storage.uploadFile(req.file.buffer, req.file.originalname, req.file.mimetype);
      const files = Array.isArray(result) ? result : result.data || result.files || [result];
      if (files.length > 0) {
        data.pose_image = files[0].id || files[0].file_id || null;
      }
    }

    if (Object.keys(data).length > 0) {
      await db.update('friend_profiles', data, 'role_name = ?', [req.params.role]);
    }
    res.json({ success: true });
  } catch (err) {
    console.error('Update friend profile error:', err);
    res.status(500).json({ error: 'Error actualizando perfil.' });
  }
});

// PUT /api/admin/posts/:id/pin — Toggle pin
router.put('/posts/:id/pin', async (req, res) => {
  try {
    const post = await db.selectOne('posts', 'id = ?', [req.params.id]);
    if (!post) return res.status(404).json({ error: 'Post no encontrado.' });
    await db.update('posts', { is_pinned: post.is_pinned ? 0 : 1 }, 'id = ?', [req.params.id]);
    res.json({ success: true, pinned: !post.is_pinned });
  } catch (err) {
    res.status(500).json({ error: 'Error fijando publicación.' });
  }
});

// GET /api/admin/stats — Dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const users = await db.query('SELECT COUNT(*) as count FROM users');
    const posts = await db.query('SELECT COUNT(*) as count FROM posts');
    const servers = await db.query('SELECT COUNT(*) as count FROM game_servers WHERE is_active = 1');
    const pendingReqs = await db.query("SELECT COUNT(*) as count FROM server_requests WHERE status = 'pending'");
    const extract = (r) => { const d = Array.isArray(r) ? r : r.data || []; return d[0] ? d[0].count : 0; };
    res.json({
      stats: {
        users: extract(users), posts: extract(posts),
        servers: extract(servers), pendingRequests: extract(pendingReqs)
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Error obteniendo estadísticas.' });
  }
});

module.exports = router;
