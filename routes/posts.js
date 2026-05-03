/**
 * ThePibes — Posts Routes
 */
const express = require('express');
const db = require('../services/db');
const storage = require('../services/storage');
const upload = require('../middleware/upload');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

// GET /api/posts — List posts
router.get('/', async (req, res) => {
  try {
    const { category, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    let sql = `SELECT p.*, u.username, u.profile_photo FROM posts p JOIN users u ON p.user_id = u.id`;
    const params = [];
    if (category && category !== 'all') {
      sql += ` WHERE p.category = ?`;
      params.push(category);
    }
    sql += ` ORDER BY p.is_pinned DESC, p.created_at DESC LIMIT ${parseInt(limit)} OFFSET ${parseInt(offset)}`;
    const posts = await db.query(sql, params);
    const data = Array.isArray(posts) ? posts : posts.data || [];

    // Get media for each post
    for (const post of data) {
      const media = await db.select('post_media', 'post_id = ?', [post.id], 'ORDER BY order_index');
      post.media = Array.isArray(media) ? media : media.data || [];
    }

    res.json({ posts: data });
  } catch (err) {
    console.error('List posts error:', err);
    res.status(500).json({ error: 'Error obteniendo publicaciones.' });
  }
});

// GET /api/posts/:id — Single post
router.get('/:id', async (req, res) => {
  try {
    const post = await db.query(
      `SELECT p.*, u.username, u.profile_photo FROM posts p JOIN users u ON p.user_id = u.id WHERE p.id = ?`,
      [req.params.id]
    );
    const data = Array.isArray(post) ? post : post.data || [];
    if (data.length === 0) return res.status(404).json({ error: 'Publicación no encontrada.' });

    const p = data[0];
    const media = await db.select('post_media', 'post_id = ?', [p.id], 'ORDER BY order_index');
    p.media = Array.isArray(media) ? media : media.data || [];

    const comments = await db.query(
      `SELECT c.*, u.username, u.profile_photo FROM comments c JOIN users u ON c.user_id = u.id WHERE c.post_id = ? ORDER BY c.created_at ASC`,
      [p.id]
    );
    p.comments = Array.isArray(comments) ? comments : comments.data || [];

    res.json({ post: p });
  } catch (err) {
    res.status(500).json({ error: 'Error obteniendo publicación.' });
  }
});

// POST /api/posts — Create post
router.post('/', requireAuth, upload.array('media', 10), async (req, res) => {
  try {
    const { title, body, category } = req.body;
    if (!title || !body) return res.status(400).json({ error: 'Título y cuerpo son obligatorios.' });

    await db.insert('posts', {
      user_id: req.session.userId,
      title,
      body,
      category: category || 'general'
    });

    // Get the created post
    const post = await db.query(
      `SELECT * FROM posts WHERE user_id = ? ORDER BY id DESC LIMIT 1`,
      [req.session.userId]
    );
    const postData = Array.isArray(post) ? post : post.data || [];
    const newPost = postData[0];

    // Upload media files
    if (req.files && req.files.length > 0 && newPost) {
      for (let i = 0; i < req.files.length; i++) {
        const file = req.files[i];
        const result = await storage.uploadFile(file.buffer, file.originalname, file.mimetype);
        const files = Array.isArray(result) ? result : result.data || result.files || [result];
        if (files.length > 0) {
          const mediaType = file.mimetype.startsWith('video') ? 'video' : 'image';
          await db.insert('post_media', {
            post_id: newPost.id,
            media_type: mediaType,
            url: storage.getFileUrl(files[0].id || files[0].file_id),
            storage_file_id: files[0].id || files[0].file_id,
            order_index: i
          });
        }
      }
    }

    res.json({ success: true, post: newPost });
  } catch (err) {
    console.error('Create post error:', err);
    res.status(500).json({ error: 'Error creando publicación.' });
  }
});

// POST /api/posts/:id/comments — Add comment
router.post('/:id/comments', requireAuth, async (req, res) => {
  try {
    const { body } = req.body;
    if (!body) return res.status(400).json({ error: 'El comentario no puede estar vacío.' });

    await db.insert('comments', {
      post_id: req.params.id,
      user_id: req.session.userId,
      body
    });

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Error agregando comentario.' });
  }
});

// DELETE /api/posts/:id — Delete post (owner or admin)
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const post = await db.selectOne('posts', 'id = ?', [req.params.id]);
    if (!post) return res.status(404).json({ error: 'No encontrada.' });

    // Check ownership or admin
    const roles = await db.query(
      `SELECT r.name FROM user_roles ur JOIN roles r ON ur.role_id = r.id WHERE ur.user_id = ?`,
      [req.session.userId]
    );
    const roleNames = (Array.isArray(roles) ? roles : roles.data || []).map(r => r.name);
    if (post.user_id !== req.session.userId && !roleNames.includes('admin')) {
      return res.status(403).json({ error: 'No tienes permisos.' });
    }

    await db.delete('comments', 'post_id = ?', [req.params.id]);
    await db.delete('post_media', 'post_id = ?', [req.params.id]);
    await db.delete('posts', 'id = ?', [req.params.id]);

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Error eliminando publicación.' });
  }
});

module.exports = router;
