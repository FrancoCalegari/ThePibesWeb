/**
 * ThePibes — Auth Routes
 */
const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../services/db');
const storage = require('../services/storage');
const upload = require('../middleware/upload');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

// POST /api/auth/register
router.post('/register', upload.single('avatar'), async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Nombre, email y contraseña son obligatorios.' });
    }

    // Check existing
    const existing = await db.selectOne('users', 'email = ? OR username = ?', [email, username]);
    if (existing) {
      return res.status(409).json({ error: 'El email o nombre de usuario ya está registrado.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    let profilePhoto = null;

    // Upload avatar if provided
    if (req.file) {
      const result = await storage.uploadFile(req.file.buffer, req.file.originalname, req.file.mimetype);
      const files = Array.isArray(result) ? result : result.data || result.files || [result];
      if (files.length > 0) {
        profilePhoto = files[0].id || files[0].file_id || null;
      }
    }

    await db.insert('users', {
      username,
      email,
      password_hash: passwordHash,
      profile_photo: profilePhoto
    });

    // Get the new user
    const user = await db.selectOne('users', 'email = ?', [email]);
    if (!user) return res.status(500).json({ error: 'Error creando usuario.' });

    // Assign default 'user' role
    const userRole = await db.selectOne('roles', "name = 'user'");
    if (userRole) {
      await db.insert('user_roles', { user_id: user.id, role_id: userRole.id });
    }

    // Create session
    req.session.userId = user.id;
    req.session.username = user.username;

    res.json({ success: true, user: { id: user.id, username: user.username, email: user.email } });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Error en el registro: ' + err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email y contraseña son obligatorios.' });
    }

    const user = await db.selectOne('users', 'email = ?', [email]);
    if (!user) return res.status(401).json({ error: 'Credenciales incorrectas.' });

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ error: 'Credenciales incorrectas.' });

    // Get roles
    const roles = await db.query(
      `SELECT r.name FROM user_roles ur JOIN roles r ON ur.role_id = r.id WHERE ur.user_id = ?`,
      [user.id]
    );
    const roleNames = (Array.isArray(roles) ? roles : roles.data || []).map(r => r.name);

    req.session.userId = user.id;
    req.session.username = user.username;

    res.json({
      success: true,
      user: {
        id: user.id, username: user.username, email: user.email,
        profile_photo: user.profile_photo, roles: roleNames
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Error en el login.' });
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true });
  });
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await db.selectOne('users', 'id = ?', [req.session.userId]);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado.' });

    const roles = await db.query(
      `SELECT r.name FROM user_roles ur JOIN roles r ON ur.role_id = r.id WHERE ur.user_id = ?`,
      [user.id]
    );
    const roleNames = (Array.isArray(roles) ? roles : roles.data || []).map(r => r.name);
    delete user.password_hash;
    user.roles = roleNames;

    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: 'Error obteniendo usuario.' });
  }
});

module.exports = router;
