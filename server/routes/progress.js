const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/weekly', (req, res) => {
  const goals = db.prepare('SELECT * FROM goals WHERE id = 1').get();

  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }

  const data = days.map(date => {
    const row = db.prepare(`
      SELECT COALESCE(SUM(f.calories * fl.servings), 0) as total_calories,
             COALESCE(SUM(f.protein_g * fl.servings), 0) as total_protein,
             COALESCE(SUM(f.carbs_g * fl.servings), 0) as total_carbs,
             COALESCE(SUM(f.fat_g * fl.servings), 0) as total_fat
      FROM food_log fl JOIN foods f ON fl.food_id = f.id
      WHERE fl.date = ?
    `).get(date);

    return {
      date,
      calories: Math.round(row.total_calories),
      protein_g: Math.round(row.total_protein),
      carbs_g: Math.round(row.total_carbs),
      fat_g: Math.round(row.total_fat),
      goal_calories: goals.calories,
      goal_protein: goals.protein_g,
    };
  });

  const daysWithData = data.filter(d => d.calories > 0);
  const avgCalories = daysWithData.length
    ? Math.round(daysWithData.reduce((s, d) => s + d.calories, 0) / daysWithData.length)
    : 0;
  const avgProtein = daysWithData.length
    ? Math.round(daysWithData.reduce((s, d) => s + d.protein_g, 0) / daysWithData.length)
    : 0;
  const bestDay = daysWithData.reduce((best, d) => {
    const diff = Math.abs(d.calories - goals.calories);
    return !best || diff < Math.abs(best.calories - goals.calories) ? d : best;
  }, null);

  res.json({ days: data, stats: { avgCalories, avgProtein, bestDay } });
});

module.exports = router;
