const express = require('express');
const db = require('./db');
const r = express.Router();

r.get('/', (req, res) => {
  const { q='', type='', favorite='', status='' } = req.query;
  let sql = `SELECT * FROM items WHERE 1=1`;
  const params = [];
  if (q) { sql += ` AND title LIKE ?`; params.push(`%${q}%`); }
  if (type) { sql += ` AND type = ?`; params.push(type); }
  if (favorite !== '') { sql += ` AND favorite = ?`; params.push(Number(favorite?1:0)); }
  if (status) { sql += ` AND status = ?`; params.push(status); }
  sql += ` ORDER BY id DESC`;
  res.json(db.prepare(sql).all(...params));
});

r.post('/', (req, res) => {
  const { title, type, year=null, status='planned', favorite=0, rating=null, comment=null } = req.body;
  if (!title || !type) return res.status(400).json({error:'title & type required'});
  const stmt = db.prepare(`INSERT INTO items(title,type,year,status,favorite,rating,comment) VALUES (?,?,?,?,?,?,?)`);
  const info = stmt.run(title, type, year, status, favorite?1:0, rating, comment);
  res.status(201).json({ id: info.lastInsertRowid, title, type, year, status, favorite: favorite?1:0, rating, comment });
});

r.put('/:id', (req, res) => {
  const prev = db.prepare(`SELECT * FROM items WHERE id=?`).get(req.params.id);
  if (!prev) return res.status(404).json({error:'not found'});
  const { title=prev.title, type=prev.type, year=prev.year, status=prev.status, favorite=prev.favorite, rating=prev.rating, comment=prev.comment } = req.body;
  const info = db.prepare(`UPDATE items SET title=?, type=?, year=?, status=?, favorite=?, rating=?, comment=? WHERE id=?`)
    .run(title, type, year, status, favorite?1:0, rating, comment, req.params.id);
  res.json({ id:Number(req.params.id), title, type, year, status, favorite: favorite?1:0, rating, comment });
});

r.delete('/:id', (req, res) => {
  const info = db.prepare(`DELETE FROM items WHERE id=?`).run(req.params.id);
  if (!info.changes) return res.status(404).json({error:'not found'});
  res.status(204).send();
});

r.get('/:id/tags', (req, res) => {
  const rows = db.prepare(`
    SELECT t.* FROM tags t
    JOIN item_tags it ON it.tag_id = t.id
    WHERE it.item_id = ?
  `).all(req.params.id);
  res.json(rows);
});

r.post('/:id/tags/:tagId', (req, res) => {
  try {
    db.prepare(`INSERT INTO item_tags(item_id,tag_id) VALUES (?,?)`).run(req.params.id, req.params.tagId);
    res.status(201).json({ok:true});
  } catch { res.status(409).json({error:'already linked'}); }
});
r.delete('/:id/tags/:tagId', (req, res) => {
  db.prepare(`DELETE FROM item_tags WHERE item_id=? AND tag_id=?`).run(req.params.id, req.params.tagId);
  res.status(204).send();
});

module.exports = r;