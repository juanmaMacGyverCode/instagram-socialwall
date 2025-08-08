// services/instagramAPI.js
const axios = require('axios');
const { getToken, refreshLongLivedToken } = require('./tokenManager');

const IG_USER_ID = process.env.IG_USER_ID;
const BASE = `https://graph.facebook.com/v23.0`;

async function fetchPage(url, params) {
  const { data } = await axios.get(url, { params, timeout: 15000 });
  return data;
}

function mapItem(p) {
  const imageUrl = p.media_type === 'VIDEO' ? (p.thumbnail_url || p.media_url) : p.media_url;
  return {
    id: p.id,
    media_type: p.media_type,
    imageUrl,
    caption: p.caption || '',
    permalink: p.permalink,
    timestamp: p.timestamp
  };
}

async function fetchMediaBatch(token, afterCursor) {
  const params = {
    fields: 'id,media_type,media_url,thumbnail_url,caption,permalink,timestamp',
    access_token: token,
    limit: 24,
  };
  if (afterCursor) params.after = afterCursor;
  return fetchPage(`${BASE}/${IG_USER_ID}/media`, params);
}

async function getLatestPosts() {
  // usada por el slider
  let token = getToken();
  try {
    const data = await fetchMediaBatch(token);
    return (data.data || []).map(mapItem);
  } catch (e) {
    if (e?.response?.data?.error?.code === 190) {
      token = await refreshLongLivedToken();
      const data = await fetchMediaBatch(token);
      return (data.data || []).map(mapItem);
    }
    throw e;
  }
}

// NUEVO: galería con paginado
async function getMediaPage(after) {
  let token = getToken();
  try {
    const data = await fetchMediaBatch(token, after);
    return {
      items: (data.data || []).map(mapItem),
      next: data.paging?.cursors?.after || null,
      prev: data.paging?.cursors?.before || null,
      hasNext: Boolean(data.paging?.next),
      hasPrev: Boolean(data.paging?.previous),
    };
  } catch (e) {
    if (e?.response?.data?.error?.code === 190) {
      await refreshLongLivedToken();
      const data = await fetchMediaBatch(getToken(), after);
      return {
        items: (data.data || []).map(mapItem),
        next: data.paging?.cursors?.after || null,
        prev: data.paging?.cursors?.before || null,
        hasNext: Boolean(data.paging?.next),
        hasPrev: Boolean(data.paging?.previous),
      };
    }
    throw e;
  }
}

module.exports = { getLatestPosts, getMediaPage };
