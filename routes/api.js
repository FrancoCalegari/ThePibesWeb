/**
 * ThePibes — API Route Index
 */
const express = require('express');
const router = express.Router();

router.use('/auth', require('./auth'));
router.use('/users', require('./users'));
router.use('/posts', require('./posts'));
router.use('/servers', require('./servers'));
router.use('/events', require('./events'));
router.use('/admin', require('./admin'));

// Storage proxy — serve files through our server to avoid exposing API key
const fetch = require('node-fetch');
const config = require('../config');

router.get('/files/:id', async (req, res) => {
  try {
    const fileRes = await fetch(`${config.API_BASE}/storage/files/${req.params.id}`, {
      headers: { 'X-API-KEY': config.API_KEY }
    });
    if (!fileRes.ok) return res.status(404).send('File not found');

    const contentType = fileRes.headers.get('content-type');
    if (contentType) res.set('Content-Type', contentType);
    res.set('Cache-Control', 'public, max-age=86400');
    fileRes.body.pipe(res);
  } catch (err) {
    res.status(500).send('Error fetching file');
  }
});

module.exports = router;
