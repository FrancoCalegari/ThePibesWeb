/**
 * ThePibes — Auth Middleware
 */
const db = require('../services/db');

// Check if user is logged in
function requireAuth(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ error: 'No autorizado. Inicia sesión.' });
  }
  next();
}

// Check if user has admin role
async function requireAdmin(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ error: 'No autorizado.' });
  }
  try {
    const roles = await db.query(
      `SELECT r.name FROM user_roles ur JOIN roles r ON ur.role_id = r.id WHERE ur.user_id = ?`,
      [req.session.userId]
    );
    const roleNames = (Array.isArray(roles) ? roles : roles.data || []).map(r => r.name);
    if (!roleNames.includes('admin')) {
      return res.status(403).json({ error: 'Se requiere rol de admin.' });
    }
    req.userRoles = roleNames;
    next();
  } catch (err) {
    res.status(500).json({ error: 'Error verificando permisos.' });
  }
}

// Attach user info to request if logged in
async function attachUser(req, res, next) {
  if (req.session && req.session.userId) {
    try {
      const user = await db.selectOne('users', 'id = ?', [req.session.userId]);
      if (user) {
        const roles = await db.query(
          `SELECT r.name FROM user_roles ur JOIN roles r ON ur.role_id = r.id WHERE ur.user_id = ?`,
          [req.session.userId]
        );
        user.roles = (Array.isArray(roles) ? roles : roles.data || []).map(r => r.name);
        delete user.password_hash;
        req.currentUser = user;
      }
    } catch (e) { /* ignore */ }
  }
  next();
}

module.exports = { requireAuth, requireAdmin, attachUser };
