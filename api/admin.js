// Owner-only actions. Every call must carry the ADMIN_PASSWORD from your Vercel settings.
const crypto = require('crypto');
const { listResidents, addNames, removeName, listPosts, addPost, removePost } = require('./_db');
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });
  const b = req.body || {};
  if (!process.env.ADMIN_PASSWORD || !same(b.password || '', process.env.ADMIN_PASSWORD)) {
    await new Promise(r => setTimeout(r, 600));
    return res.status(401).json({ error: 'Wrong password.' });
  }
  try {
    if (b.action === 'add') {
      const names = Array.isArray(b.names) ? b.names.slice(0, 500) : [];
      const out = await addNames(names, b.date);
      return res.status(200).json({ ...out, total: (await listResidents()).length });
    }
    if (b.action === 'remove') {
      const n = await removeName(b.name);
      return res.status(200).json({ removed: n, total: (await listResidents()).length });
    }
    if (b.action === 'post') {
      const ok = await addPost(b.title, b.body);
      return ok ? res.status(200).json({ posted: 1 }) : res.status(400).json({ error: 'Title and text are required.' });
    }
    if (b.action === 'delpost') return res.status(200).json({ removed: await removePost(b.id) });
    if (b.action === 'posts') return res.status(200).json({ posts: await listPosts() });
    if (b.action === 'list') return res.status(200).json({ residents: await listResidents() });
    return res.status(400).json({ error: 'Unknown action.' });
  } catch (e) {
    return res.status(500).json({ error: 'Server error.' });
  }
};
