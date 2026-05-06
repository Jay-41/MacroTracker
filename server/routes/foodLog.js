const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/:date', (req, res) => {
  const { date } = req.params;
  const entries = db.prepare(`
    SELECT fl.id, fl.meal, fl.servings,
      f.name, f.serving_size, f.calories, f.protein_g, f.carbs_g, f.fat_g, f.id as food_id
    FROM food_log fl
    JOIN foods f ON fl.food_id = f.id
    WHERE fl.date = ?
    ORDER BY fl.created_at ASC
  `).all(date);

  const meals = { breakfast: [], lunch: [], dinner: [], snacks: [] };
  const totals = { calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0 };

  for (const e of entries) {
    const item = {
      id: e.id,
      food_id: e.food_id,
      name: e.name,
      serving_size: e.serving_size,
      servings: e.servings,
      calories: Math.round(e.calories * e.servings),
      protein_g: Math.round(e.protein_g * e.servings * 10) / 10,
      carbs_g: Math.round(e.carbs_g * e.servings * 10) / 10,
      fat_g: Math.round(e.fat_g * e.servings * 10) / 10,
    };
    meals[e.meal].push(item);
    totals.calories += item.calories;
    totals.protein_g += item.protein_g;
    totals.carbs_g += item.carbs_g;
    totals.fat_g += item.fat_g;
  }

  totals.protein_g = Math.round(totals.protein_g * 10) / 10;
  totals.carbs_g = Math.round(totals.carbs_g * 10) / 10;
  totals.fat_g = Math.round(totals.fat_g * 10) / 10;

  res.json({ meals, totals });
});

router.post('/:date', (req, res) => {
  const { date } = req.params;
  const { food_id, meal, servings } = req.body;
  const result = db.prepare(`
    INSERT INTO food_log (date, meal, food_id, servings) VALUES (?, ?, ?, ?)
  `).run(date, meal, food_id, servings);

  const entry = db.prepare(`
    SELECT fl.id, fl.meal, fl.servings,
      f.name, f.serving_size, f.calories, f.protein_g, f.carbs_g, f.fat_g, f.id as food_id
    FROM food_log fl JOIN foods f ON fl.food_id = f.id
    WHERE fl.id = ?
  `).get(result.lastInsertRowid);

  res.status(201).json({
    id: entry.id,
    food_id: entry.food_id,
    meal: entry.meal,
    name: entry.name,
    serving_size: entry.serving_size,
    servings: entry.servings,
    calories: Math.round(entry.calories * entry.servings),
    protein_g: Math.round(entry.protein_g * entry.servings * 10) / 10,
    carbs_g: Math.round(entry.carbs_g * entry.servings * 10) / 10,
    fat_g: Math.round(entry.fat_g * entry.servings * 10) / 10,
  });
});

router.delete('/:date/:id', (req, res) => {
  const { id } = req.params;
  db.prepare('DELETE FROM food_log WHERE id = ?').run(id);
  res.json({ success: true });
});

router.get('/:date/water', (req, res) => {
  const { date } = req.params;
  const row = db.prepare('SELECT amount_ml FROM water_log WHERE date = ?').get(date);
  res.json({ amount_ml: row ? row.amount_ml : 0 });
});

router.put('/:date/water', (req, res) => {
  const { date } = req.params;
  const { amount_ml } = req.body;
  db.prepare(`
    INSERT INTO water_log (date, amount_ml) VALUES (?, ?)
    ON CONFLICT(date) DO UPDATE SET amount_ml = excluded.amount_ml
  `).run(date, amount_ml);
  res.json({ amount_ml });
});

module.exports = router;
