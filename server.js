/**
 * ThePibes — Express Server
 */
const express = require('express');
const session = require('express-session');
const path = require('path');
const config = require('./config');

const app = express();

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Sessions
app.use(session({
  secret: config.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 7 * 24 * 60 * 60 * 1000 } // 7 days
}));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// API routes
app.use('/api', require('./routes/api'));

// SPA fallback — all non-API routes serve the main layout
app.get('*', (req, res) => {
  res.render('layout', { title: 'ThePibes — Foro del Grupo' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Error interno del servidor.' });
});

app.listen(config.PORT, () => {
  console.log(`\n  🎮 ThePibes server running at http://localhost:${config.PORT}\n`);
});
