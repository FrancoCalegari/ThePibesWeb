/**
 * ThePibes — Configuration
 */
require('dotenv').config();

module.exports = {
  PORT: process.env.PORT || 3000,
  SESSION_SECRET: process.env.SESSION_SECRET || 'thepibes-secret-key-2026',

  // Spider API
  API_BASE: process.env.API_BASE || 'http://192.168.100.181:3006/api/v1',
  API_KEY: process.env.API_KEY || '',
  DB_NAME: process.env.DB_NAME || 'sw_Franco Calegari_Thepibes',
  STORAGE_PROJECT_ID: process.env.STORAGE_PROJECT_ID || 15,

  // Roles
  MAX_ROLES: 5,
  FRIEND_ROLES: ['Gabo', 'Lauty', 'Octavio', 'Giannino', 'Agus', 'Franco'],
  ALL_ROLES: ['user', 'admin', 'Gabo', 'Lauty', 'Octavio', 'Giannino', 'Agus', 'Franco'],
  POST_CATEGORIES: ['general', 'gaming', 'memes', 'musica', 'tech', 'anuncios'],

  FRIEND_PROFILES: [
    { role: 'Gabo',     displayName: 'Gabo',     color: '#7c3aed', shortDesc: 'El cerebro del grupo. Siempre con una idea nueva.' },
    { role: 'Lauty',    displayName: 'Lauty',    color: '#06b6d4', shortDesc: 'El más gracioso. Si algo te hace reír, fue idea suya.' },
    { role: 'Octavio',  displayName: 'Octavio',  color: '#10b981', shortDesc: 'El deportista. Cuando no está en la cancha, programa.' },
    { role: 'Giannino', displayName: 'Giannino', color: '#f43f5e', shortDesc: 'El chef y filósofo. Siempre tiene una reflexión épica.' },
    { role: 'Agus',     displayName: 'Agus',     color: '#f59e0b', shortDesc: 'El técnico. Cualquier cosa rota, Agus la arregla.' },
    { role: 'Franco',   displayName: 'Franco',   color: '#8b5cf6', shortDesc: 'El organizador. Servidor prendido y plan listo.' }
  ]
};
