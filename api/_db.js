// Small Supabase REST helper. Keys are read on the server only.
const U = process.env.SUPABASE_URL;
const K = process.env.SUPABASE_SERVICE_KEY;
// New-style keys (sb_secret_...) go in the apikey header only; legacy JWT keys also go in Authorization.
const H = { apikey: K, 'Content-Type': 'application/json', ...(K && !K.startsWith('sb_') ? { Authorization: 'Bearer ' + K } : {}) };
const MAX = 1000;

const clean = s => String(s || '').trim().replace(/^@+/, '').replace(/\s+/g, ' ');
const validName = n => n.length >= 2 && n.length <= 40 && /^[\p{L}\p{N} ._'-]+$/u.test(n);

async function listResidents() {
  const r = await fetch(`${U}/rest/v1/residents?select=name,joined_at&order=id.asc&limit=${MAX}`, { headers: H });
  if (!r.ok) throw new Error('list ' + r.status + ' ' + (await r.text()).replace(/\s+/g, ' ').slice(0, 110));
  return (await r.json()).map(x => ({ user: x.name, joined: x.joined_at }));
}
async function addNames(names, date) {
  const current = await listResidents();
  const room = MAX - current.length;
  const seen = new Set();
  const rows = [];
  for (const raw of names) {
    const name = clean(raw), key = name.toLowerCase();
    if (!validName(name) || seen.has(key)) continue;
    seen.add(key);
    rows.push({ name, name_key: key, joined_at: /^\d{4}-\d{2}-\d{2}$/.test(date || '') ? date : undefined });
  }
  const todo = rows.slice(0, Math.max(0, room));
  if (!todo.length) return { added: 0, skipped: rows.length };
  const r = await fetch(`${U}/rest/v1/residents?on_conflict=name_key`, {
    method: 'POST',
    headers: { ...H, Prefer: 'resolution=ignore-duplicates,return=representation' },
    body: JSON.stringify(todo)
  });
  if (!r.ok) throw new Error('insert ' + r.status);
  const inserted = await r.json();
  return { added: inserted.length, skipped: names.length - inserted.length };
}
async function removeName(raw) {
  const key = clean(raw).toLowerCase();
  const r = await fetch(`${U}/rest/v1/residents?name_key=eq.${encodeURIComponent(key)}`, {
    method: 'DELETE', headers: { ...H, Prefer: 'return=representation' }
  });
  if (!r.ok) throw new Error('delete ' + r.status);
  return (await r.json()).length;
}
async function listPosts() {
  const r = await fetch(`${U}/rest/v1/posts?select=id,title,body,created_at&order=id.desc&limit=10`, { headers: H });
  if (!r.ok) throw new Error('posts ' + r.status);
  return r.json();
}
async function addPost(title, body) {
  title = String(title || '').trim().slice(0, 80); body = String(body || '').trim().slice(0, 600);
  if (title.length < 2 || body.length < 2) return 0;
  const r = await fetch(`${U}/rest/v1/posts`, { method: 'POST', headers: { ...H, Prefer: 'return=minimal' }, body: JSON.stringify({ title, body }) });
  if (!r.ok) throw new Error('post ' + r.status);
  return 1;
}
async function removePost(id) {
  const n = Number(id); if (!Number.isInteger(n)) return 0;
  const r = await fetch(`${U}/rest/v1/posts?id=eq.${n}`, { method: 'DELETE', headers: { ...H, Prefer: 'return=representation' } });
  if (!r.ok) throw new Error('delpost ' + r.status);
  return (await r.json()).length;
}
module.exports = { listResidents, addNames, removeName, listPosts, addPost, removePost, clean, validName };
