const express = require('express');
const db = require('./db');
const r = express.Router();

r.get('/', (req, res) => {
  const rows = db.prepare(`SELECT * FROM lists ORDER BY id DESC`).all();
  res.json(rows);
});

r.post('/', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({error:'name required'});
  const info = db.prepare(`INSERT INTO lists(name) VALUES (?)`).run(name.trim());
  res.status(201).json({ id: info.lastInsertRowid, name: name.trim() });
});

r.put('/:id', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({error:'name required'});
  const info = db.prepare(`UPDATE lists SET name=? WHERE id=?`).run(name.trim(), req.params.id);
  if (!info.changes) return res.status(404).json({error:'not found'});
  res.json({ id:Number(req.params.id), name: name.trim() });
});

r.delete('/:id', (req, res) => {
  const info = db.prepare(`DELETE FROM lists WHERE id=?`).run(req.params.id);
  if (!info.changes) return res.status(404).json({error:'not found'});
  res.status(204).send();
});

r.get('/:id/items', (req, res) => {
  const rows = db.prepare(`
    SELECT i.* FROM items i
    JOIN list_items li ON li.item_id = i.id
    WHERE li.list_id = ?
    ORDER BY i.id DESC
  `).all(req.params.id);
  res.json(rows);
});

r.post('/:id/items/:itemId', (req, res) => {
  try {
    db.prepare(`INSERT INTO list_items(list_id,item_id) VALUES (?,?)`).run(req.params.id, req.params.itemId);
    res.status(201).json({ok:true});
  } catch {
    res.status(409).json({error:'already in list'});
  }
});

r.delete('/:id/items/:itemId', (req, res) => {
  db.prepare(`DELETE FROM list_items WHERE list_id=? AND item_id=?`).run(req.params.id, req.params.itemId);
  res.status(204).send();
});

module.exports = r;