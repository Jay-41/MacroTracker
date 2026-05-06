const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/search', (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) return res.json([]);
  const results = db.prepare(`
    SELECT * FROM foods WHERE name LIKE ? ORDER BY is_custom DESC, name ASC LIMIT 20
  `).all(`%${q}%`);
  res.json(results);
});

router.post('/custom', (req, res) => {
  const { name, serving_size, calories, protein_g, carbs_g, fat_g } = req.body;
  const result = db.prepare(`
    INSERT INTO foods (name, serving_size, calories, protein_g, carbs_g, fat_g, is_custom)
    VALUES (?, ?, ?, ?, ?, ?, 1)
  `).run(name, serving_size, calories, protein_g, carbs_g, fat_g);
  const food = db.prepare('SELECT * FROM foods WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(food);
});

module.exports = router;
