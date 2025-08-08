// services/tokenManager.js
const fs = require('fs');
const path = require('path');
const axios = require('axios');

const TOKEN_PATH = path.join(__dirname, '..', 'data', 'token.json');
const APP_ID = process.env.FB_APP_ID;
const APP_SECRET = process.env.FB_APP_SECRET;

// lectura / escritura
function readTokenFile() {
  try {
    const raw = fs.readFileSync(TOKEN_PATH, 'utf8');
    return JSON.parse(raw || '{}');
  } catch { return {}; }
}
function writeTokenFile(access_token) {
  fs.mkdirSync(path.dirname(TOKEN_PATH), { recursive: true });
  fs.writeFileSync(
    TOKEN_PATH,
    JSON.stringify({ access_token, saved_at: new Date().toISOString() }, null, 2)
  );
}
function getToken() {
  const f = readTokenFile();
  return f.access_token || process.env.IG_ACCESS_TOKEN;
}
function daysSince(dateIso) {
  if (!dateIso) return Infinity;
  const ms = Date.now() - new Date(dateIso).getTime();
  return ms / (1000*60*60*24);
}

// renueva siempre que se le llama
async function refreshLongLivedToken() {
  if (!APP_ID || !APP_SECRET) throw new Error('Faltan FB_APP_ID/FB_APP_SECRET');
  const current = getToken();
  if (!current) throw new Error('No hay token actual');

  const { data } = await axios.get('https://graph.facebook.com/v23.0/oauth/access_token', {
    params: {
      grant_type: 'fb_exchange_token',
      client_id: APP_ID,
      client_secret: APP_SECRET,
      fb_exchange_token: current,
    },
    timeout: 15000
  });

  writeTokenFile(data.access_token);
  return data.access_token;
}

// solo renueva si “toca”
async function maybeRefreshToken() {
  const meta = readTokenFile();
  const edad = daysSince(meta.saved_at);
  // margen: renueva si pasaron >= 45-5 = 40 días (ajusta a gusto)
  if (edad >= 40 || !meta.access_token) {
    await refreshLongLivedToken();
    return 'refreshed';
  }
  return 'skipped';
}

module.exports = { getToken, refreshLongLivedToken, maybeRefreshToken };
