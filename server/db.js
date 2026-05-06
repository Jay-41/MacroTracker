const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, 'tracker.db'));

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS goals (
    id INTEGER PRIMARY KEY DEFAULT 1,
    calories INTEGER NOT NULL DEFAULT 2000,
    protein_g INTEGER NOT NULL DEFAULT 150,
    carbs_g INTEGER NOT NULL DEFAULT 200,
    fat_g INTEGER NOT NULL DEFAULT 65,
    current_weight REAL,
    target_weight REAL,
    weight_unit TEXT NOT NULL DEFAULT 'lbs',
    water_goal_ml INTEGER NOT NULL DEFAULT 2500
  );

  CREATE TABLE IF NOT EXISTS foods (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    serving_size TEXT NOT NULL,
    calories INTEGER NOT NULL,
    protein_g REAL NOT NULL,
    carbs_g REAL NOT NULL,
    fat_g REAL NOT NULL,
    is_custom INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS food_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    meal TEXT NOT NULL CHECK(meal IN ('breakfast','lunch','dinner','snacks')),
    food_id INTEGER NOT NULL REFERENCES foods(id),
    servings REAL NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS water_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL UNIQUE,
    amount_ml INTEGER NOT NULL DEFAULT 0
  );
`);

// Seed default goals if empty
const goalCount = db.prepare('SELECT COUNT(*) as c FROM goals').get().c;
if (goalCount === 0) {
  db.prepare(`INSERT INTO goals (id, calories, protein_g, carbs_g, fat_g, weight_unit, water_goal_ml)
    VALUES (1, 2000, 150, 200, 65, 'lbs', 2500)`).run();
}

// Seed food database if empty
const foodCount = db.prepare('SELECT COUNT(*) as c FROM foods').get().c;
if (foodCount === 0) {
  const insert = db.prepare(`INSERT INTO foods (name, serving_size, calories, protein_g, carbs_g, fat_g) VALUES (?, ?, ?, ?, ?, ?)`);
  const seedFoods = [
    ['Chicken Breast (cooked)', '100g', 165, 31, 0, 3.6],
    ['Eggs (large)', '1 egg', 72, 6.3, 0.4, 5],
    ['White Rice (cooked)', '1 cup (186g)', 242, 4.4, 53.4, 0.4],
    ['Brown Rice (cooked)', '1 cup (202g)', 248, 5.5, 51.7, 2],
    ['Rolled Oats (dry)', '0.5 cup (40g)', 150, 5, 27, 3],
    ['Banana', '1 medium (118g)', 105, 1.3, 27, 0.4],
    ['Apple', '1 medium (182g)', 95, 0.5, 25, 0.3],
    ['Broccoli', '1 cup (91g)', 31, 2.6, 6, 0.3],
    ['Salmon (cooked)', '100g', 208, 20, 0, 13],
    ['Greek Yogurt (plain, 0%)', '1 cup (245g)', 130, 23, 9, 0],
    ['Almonds', '1 oz (28g)', 164, 6, 6, 14],
    ['Whole Wheat Bread', '1 slice (43g)', 110, 5, 20, 1.5],
    ['White Bread', '1 slice (30g)', 80, 2.7, 15, 1],
    ['Pasta (cooked)', '1 cup (140g)', 220, 8, 43, 1.3],
    ['Whole Milk', '1 cup (244ml)', 149, 8, 12, 8],
    ['Skim Milk', '1 cup (244ml)', 83, 8, 12, 0.2],
    ['Cheddar Cheese', '1 oz (28g)', 113, 7, 0.4, 9],
    ['Ground Beef 80/20 (cooked)', '100g', 254, 26, 0, 17],
    ['Sweet Potato (baked)', '1 medium (130g)', 112, 2, 26, 0.1],
    ['Avocado', '0.5 avocado (68g)', 114, 1.3, 6, 10.5],
    ['Olive Oil', '1 tbsp (14g)', 119, 0, 0, 13.5],
    ['Protein Powder (whey)', '1 scoop (30g)', 120, 24, 3, 1.5],
    ['Peanut Butter', '2 tbsp (32g)', 190, 8, 7, 16],
    ['Cottage Cheese (low-fat)', '0.5 cup (113g)', 90, 14, 5, 1.3],
    ['Tuna (canned in water)', '3 oz (85g)', 73, 17, 0, 0.5],
    ['Turkey Breast (cooked)', '100g', 135, 30, 0, 1],
    ['Spinach (raw)', '1 cup (30g)', 7, 0.9, 1.1, 0.1],
    ['Blueberries', '1 cup (148g)', 84, 1.1, 21, 0.5],
    ['Strawberries', '1 cup (152g)', 49, 1, 12, 0.5],
    ['Orange', '1 medium (131g)', 62, 1.2, 15, 0.2],
    ['Quinoa (cooked)', '1 cup (185g)', 222, 8, 39, 3.5],
    ['Lentils (cooked)', '1 cup (198g)', 230, 18, 40, 0.8],
    ['Black Beans (cooked)', '1 cup (172g)', 227, 15, 41, 0.9],
    ['Tofu (firm)', '100g', 76, 8, 2, 4.8],
    ['Edamame (shelled)', '0.5 cup (75g)', 95, 8, 7, 4],
    ['Canned Chickpeas', '0.5 cup (82g)', 133, 7, 22, 2.2],
    ['Walnuts', '1 oz (28g)', 185, 4.3, 3.9, 18.5],
    ['Cashews', '1 oz (28g)', 157, 5.2, 8.6, 12.4],
    ['Greek Yogurt (full fat)', '1 cup (245g)', 220, 20, 8, 11],
    ['Bagel (plain)', '1 medium (98g)', 270, 10, 53, 1.5],
    ['Granola', '0.5 cup (59g)', 299, 7, 36, 15],
    ['Honey', '1 tbsp (21g)', 64, 0.1, 17, 0],
    ['Butter', '1 tbsp (14g)', 102, 0.1, 0, 11.5],
    ['Cream Cheese', '2 tbsp (29g)', 101, 1.8, 1.6, 10],
    ['Corn (cooked)', '1 cup (154g)', 132, 5, 29, 1.8],
    ['Carrot', '1 medium (61g)', 25, 0.6, 6, 0.1],
    ['Celery', '1 stalk (40g)', 6, 0.3, 1.2, 0.1],
    ['Cucumber', '0.5 cup sliced (52g)', 8, 0.3, 1.9, 0.1],
    ['Bell Pepper', '1 medium (119g)', 31, 1, 7, 0.3],
    ['Tomato', '1 medium (123g)', 22, 1.1, 4.8, 0.2],
    ['Mushrooms', '1 cup (70g)', 15, 2.2, 2.3, 0.2],
    ['Zucchini', '1 cup sliced (113g)', 19, 1.4, 3.5, 0.4],
    ['Cod (cooked)', '100g', 105, 23, 0, 0.9],
    ['Shrimp (cooked)', '100g', 99, 24, 0.2, 0.3],
    ['Beef Steak (sirloin, cooked)', '100g', 207, 29, 0, 9.7],
    ['Pork Tenderloin (cooked)', '100g', 166, 29, 0, 4.8],
    ['Ham (deli sliced)', '2 oz (57g)', 61, 10, 1, 2],
    ['Orange Juice', '1 cup (248ml)', 112, 1.7, 26, 0.5],
    ['Whole Egg + White', '2 eggs', 144, 12.6, 0.8, 10],
    ['Rice Cakes', '2 cakes (18g)', 70, 1.4, 15, 0.6],
    ['Dark Chocolate (70%+)', '1 oz (28g)', 170, 2, 13, 12],
  ];
  const insertMany = db.transaction((foods) => {
    for (const f of foods) insert.run(...f);
  });
  insertMany(seedFoods);
}

module.exports = db;
