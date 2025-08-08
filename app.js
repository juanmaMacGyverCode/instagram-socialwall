// app.js (punto de entrada ÚNICO en la raíz)
require('dotenv').config();
const express = require('express');
const path = require('path');
const cron = require('node-cron');

const { getMediaPage } = require('./services/instagramAPI');
const { maybeRefreshToken } = require('./services/tokenManager');

const app = express();
const PORT = process.env.PORT || 3000;

// EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Rutas básicas
app.get('/health', (_req, res) => res.send('ok'));

app.get('/gallery', async (req, res) => {
  try {
    const page = await getMediaPage(req.query.after || null);
    res.render('gallery', { page });
  } catch (e) {
    console.error(e?.response?.data || e);
    res.status(500).send('Error cargando la galería');
  }
});

// CRON: cada día a las 03:00 intenta renovar si toca
cron.schedule('0 3 * * *', async () => {
  try {
    const result = await maybeRefreshToken();
    console.log(result === 'refreshed' ? '🔁 Token IG renovado' : '⏭️ Token aún vigente');
  } catch (e) {
    console.error('❌ Error renovando token IG:', e.message);
  }
});

// Arranque
app.listen(PORT, () => {
  console.log(`Servidor en http://localhost:${PORT}`);
});

// Por si algo peta y no lo ves:
process.on('unhandledRejection', e => console.error('UNHANDLED', e));
process.on('uncaughtException', e => console.error('UNCAUGHT', e));
