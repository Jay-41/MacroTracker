const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', (req, res) => {
  const goals = db.prepare('SELECT * FROM goals WHERE id = 1').get();
  res.json(goals);
});

router.put('/', (req, res) => {
  const { calories, protein_g, carbs_g, fat_g, current_weight, target_weight, weight_unit, water_goal_ml } = req.body;
  db.prepare(`
    UPDATE goals SET
      calories = ?, protein_g = ?, carbs_g = ?, fat_g = ?,
      current_weight = ?, target_weight = ?, weight_unit = ?, water_goal_ml = ?
    WHERE id = 1
  `).run(calories, protein_g, carbs_g, fat_g, current_weight, target_weight, weight_unit, water_goal_ml);
  res.json(db.prepare('SELECT * FROM goals WHERE id = 1').get());
});

module.exports = router;
