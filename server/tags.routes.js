const express = require('express');
const db = require('./db');
const r = express.Router();

r.get('/', (req, res) => {
  const rows = db.prepare(`SELECT * FROM tags ORDER BY name ASC`).all();
  res.json(rows);
});

r.post('/', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({error:'name required'});
  try {
    const info = db.prepare(`INSERT INTO tags(name) VALUES (?)`).run(name.trim());
    res.status(201).json({ id: info.lastInsertRowid, name: name.trim() });
  } catch (e) {
    res.status(409).json({error:'tag exists'});
  }
});

r.put('/:id', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({error:'name required'});
  const info = db.prepare(`UPDATE tags SET name=? WHERE id=?`).run(name.trim(), req.params.id);
  if (!info.changes) return res.status(404).json({error:'not found'});
  res.json({ id:Number(req.params.id), name: name.trim() });
});

r.delete('/:id', (req, res) => {
  const info = db.prepare(`DELETE FROM tags WHERE id=?`).run(req.params.id);
  if (!info.changes) return res.status(404).json({error:'not found'});
  res.status(204).send();
});

module.exports = r;