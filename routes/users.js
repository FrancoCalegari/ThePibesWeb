/**
 * ThePibes — User Routes
 */
const express = require('express');
const db = require('../services/db');
const storage = require('../services/storage');
const upload = require('../middleware/upload');
const { requireAuth } = require('../middleware/auth');
const config = require('../config');
const router = express.Router();

// GET /api/users/:id — Public profile
router.get('/:id', async (req, res) => {
  try {
    const user = await db.selectOne('users', 'id = ?', [req.params.id]);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado.' });
    delete user.password_hash;

    const roles = await db.query(
      `SELECT r.name FROM user_roles ur JOIN roles r ON ur.role_id = r.id WHERE ur.user_id = ?`,
      [user.id]
    );
    user.roles = (Array.isArray(roles) ? roles : roles.data || []).map(r => r.name);

    // Check if linked to a friend profile
    const friendProfile = await db.selectOne('friend_profiles', 'user_id = ?', [user.id]);
    user.friendProfile = friendProfile || null;

    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: 'Error obteniendo perfil.' });
  }
});

// PUT /api/users/me — Update own profile
router.put('/me', requireAuth, upload.fields([
  { name: 'avatar', maxCount: 1 },
  { name: 'cv', maxCount: 1 }
]), async (req, res) => {
  try {
    const data = {};
    const fields = ['bio', 'instagram', 'discord', 'spotify', 'facebook', 'steam', 'github', 'linkedin'];
    fields.forEach(f => { if (req.body[f] !== undefined) data[f] = req.body[f]; });

    // Handle avatar upload
    if (req.files && req.files.avatar) {
      const file = req.files.avatar[0];
      const result = await storage.uploadFile(file.buffer, file.originalname, file.mimetype);
      const files = Array.isArray(result) ? result : result.data || result.files || [result];
      if (files.length > 0) data.profile_photo = files[0].id || files[0].file_id;
    }

    // Handle CV upload
    if (req.files && req.files.cv) {
      const file = req.files.cv[0];
      const result = await storage.uploadFile(file.buffer, file.originalname, file.mimetype);
      const files = Array.isArray(result) ? result : result.data || result.files || [result];
      if (files.length > 0) data.cv_url = files[0].id || files[0].file_id;
    }

    if (Object.keys(data).length > 0) {
      await db.update('users', data, 'id = ?', [req.session.userId]);
    }

    const user = await db.selectOne('users', 'id = ?', [req.session.userId]);
    delete user.password_hash;
    res.json({ success: true, user });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ error: 'Error actualizando perfil.' });
  }
});

// GET /api/users/friend/:role — Get friend profile by role name
router.get('/friend/:role', async (req, res) => {
  try {
    const profile = await db.selectOne('friend_profiles', 'role_name = ?', [req.params.role]);
    if (!profile) return res.status(404).json({ error: 'Perfil no encontrado.' });

    // If linked, get user info too
    if (profile.user_id) {
      const user = await db.selectOne('users', 'id = ?', [profile.user_id]);
      if (user) {
        delete user.password_hash;
        profile.linkedUser = user;
      }
    }
    res.json({ profile });
  } catch (err) {
    res.status(500).json({ error: 'Error obteniendo perfil de amigo.' });
  }
});

// GET /api/users/friends/all — Get all 6 friend profiles
router.get('/friends/all', async (req, res) => {
  try {
    const profiles = await db.query(`SELECT * FROM friend_profiles ORDER BY id`);
    const data = Array.isArray(profiles) ? profiles : profiles.data || [];
    res.json({ profiles: data });
  } catch (err) {
    res.status(500).json({ error: 'Error obteniendo perfiles.' });
  }
});

module.exports = router;
