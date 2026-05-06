import { useEffect, useState, useCallback, useRef } from 'react';
import { searchFoods, getFoodLog, addFoodEntry, deleteFoodEntry, createCustomFood, todayStr } from '../api';
import styles from '../styles/FoodLog.module.css';

const MEALS = ['breakfast', 'lunch', 'dinner', 'snacks'];
const MEAL_ICONS = { breakfast: '🌅', lunch: '☀️', dinner: '🌙', snacks: '🍎' };

export default function FoodLog() {
  const [selectedMeal, setSelectedMeal] = useState('breakfast');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [log, setLog] = useState(null);
  const [selected, setSelected] = useState(null); // food to add
  const [servings, setServings] = useState(1);
  const [customOpen, setCustomOpen] = useState(false);
  const [custom, setCustom] = useState({ name: '', serving_size: '', calories: '', protein_g: '', carbs_g: '', fat_g: '' });
  const debounceRef = useRef(null);
  const today = todayStr();

  const loadLog = useCallback(() => getFoodLog(today).then(setLog), [today]);

  useEffect(() => { loadLog(); }, [loadLog]);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    if (!query.trim()) { setResults([]); return; }
    debounceRef.current = setTimeout(() => {
      searchFoods(query).then(setResults);
    }, 300);
  }, [query]);

  const openModal = (food) => {
    setSelected(food);
    setServings(1);
  };

  const confirmAdd = async () => {
    if (!selected) return;
    const entry = await addFoodEntry(today, { food_id: selected.id, meal: selectedMeal, servings });
    setLog(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        meals: { ...prev.meals, [selectedMeal]: [...prev.meals[selectedMeal], entry] },
        totals: {
          calories: prev.totals.calories + entry.calories,
          protein_g: +(prev.totals.protein_g + entry.protein_g).toFixed(1),
          carbs_g: +(prev.totals.carbs_g + entry.carbs_g).toFixed(1),
          fat_g: +(prev.totals.fat_g + entry.fat_g).toFixed(1),
        }
      };
    });
    setSelected(null);
    setQuery('');
    setResults([]);
  };

  const handleDelete = async (meal, id, entry) => {
    await deleteFoodEntry(today, id);
    setLog(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        meals: { ...prev.meals, [meal]: prev.meals[meal].filter(e => e.id !== id) },
        totals: {
          calories: prev.totals.calories - entry.calories,
          protein_g: +(prev.totals.protein_g - entry.protein_g).toFixed(1),
          carbs_g: +(prev.totals.carbs_g - entry.carbs_g).toFixed(1),
          fat_g: +(prev.totals.fat_g - entry.fat_g).toFixed(1),
        }
      };
    });
  };

  const submitCustom = async (e) => {
    e.preventDefault();
    const food = await createCustomFood({
      name: custom.name,
      serving_size: custom.serving_size,
      calories: +custom.calories,
      protein_g: +custom.protein_g,
      carbs_g: +custom.carbs_g,
      fat_g: +custom.fat_g,
    });
    setCustom({ name: '', serving_size: '', calories: '', protein_g: '', carbs_g: '', fat_g: '' });
    openModal(food);
  };

  const preview = selected ? {
    calories: Math.round(selected.calories * servings),
    protein: +(selected.protein_g * servings).toFixed(1),
    carbs: +(selected.carbs_g * servings).toFixed(1),
    fat: +(selected.fat_g * servings).toFixed(1),
  } : null;

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>Food Log</h1>

      {/* Meal tabs */}
      <div className={styles.mealTabs}>
        {MEALS.map(m => (
          <button
            key={m}
            className={`${styles.mealTab} ${selectedMeal === m ? styles.active : ''}`}
            onClick={() => setSelectedMeal(m)}
          >
            {MEAL_ICONS[m]} {m.charAt(0).toUpperCase() + m.slice(1)}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className={styles.searchSection}>
        <div className={styles.searchWrap}>
          <span className={styles.searchIcon}>🔍</span>
          <input
            className={styles.searchInput}
            placeholder={`Search foods to add to ${selectedMeal}...`}
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>

        {results.length > 0 && (
          <div className={styles.results}>
            {results.map(f => (
              <div key={f.id} className={styles.resultItem} onClick={() => openModal(f)}>
                <div>
                  <div className={styles.resultName}>{f.name}</div>
                  <div className={styles.resultSub}>{f.serving_size}</div>
                </div>
                <div className={styles.resultMacros}>
                  <span className={styles.macroChip} style={{ background: 'var(--accent-cyan-dim)', color: 'var(--accent-cyan)' }}>
                    P: {f.protein_g}g
                  </span>
                  <span className={styles.macroChip} style={{ background: 'var(--accent-orange-dim)', color: 'var(--accent-orange)' }}>
                    C: {f.carbs_g}g
                  </span>
                  <span className={styles.macroChip} style={{ background: 'var(--accent-purple-dim)', color: 'var(--accent-purple)' }}>
                    F: {f.fat_g}g
                  </span>
                  <span className={styles.resultCals}>{f.calories}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {query.trim() && results.length === 0 && (
          <div className={styles.results}>
            <div className={styles.noResults}>No foods found for "{query}"</div>
          </div>
        )}
      </div>

      {/* Add modal */}
      {selected && (
        <div className={styles.modalOverlay} onClick={() => setSelected(null)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div>
              <div className={styles.modalTitle}>{selected.name}</div>
              <div className={styles.modalSub}>Per serving: {selected.serving_size}</div>
            </div>

            <div className={styles.servingRow}>
              <label style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500 }}>Servings:</label>
              <input
                type="number"
                className={styles.servingInput}
                min="0.25"
                step="0.25"
                value={servings}
                onChange={e => setServings(Math.max(0.25, +e.target.value))}
              />
            </div>

            {preview && (
              <div className={styles.macroPreview}>
                <div className={styles.previewItem}>
                  <span className={styles.previewVal} style={{ color: 'var(--accent-green)' }}>{preview.calories}</span>
                  <span className={styles.previewLabel}>Calories</span>
                </div>
                <div className={styles.previewItem}>
                  <span className={styles.previewVal} style={{ color: 'var(--accent-cyan)' }}>{preview.protein}g</span>
                  <span className={styles.previewLabel}>Protein</span>
                </div>
                <div className={styles.previewItem}>
                  <span className={styles.previewVal} style={{ color: 'var(--accent-orange)' }}>{preview.carbs}g</span>
                  <span className={styles.previewLabel}>Carbs</span>
                </div>
                <div className={styles.previewItem}>
                  <span className={styles.previewVal} style={{ color: 'var(--accent-purple)' }}>{preview.fat}g</span>
                  <span className={styles.previewLabel}>Fat</span>
                </div>
              </div>
            )}

            <div className={styles.modalBtns}>
              <button className={styles.cancelBtn} onClick={() => setSelected(null)}>Cancel</button>
              <button className={styles.addBtn} onClick={confirmAdd}>
                Add to {selectedMeal.charAt(0).toUpperCase() + selectedMeal.slice(1)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Today's log grouped by meal */}
      {log && (
        <div className={styles.logSection}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 700, color: 'var(--text-secondary)' }}>
            Today's Log
          </h2>
          {MEALS.map(meal => {
            const items = log.meals[meal] || [];
            const mealCals = items.reduce((s, i) => s + i.calories, 0);
            return (
              <div key={meal} className={styles.mealGroup}>
                <div className={styles.mealGroupHeader}>
                  <span className={styles.mealGroupName}>{MEAL_ICONS[meal]} {meal}</span>
                  <span className={styles.mealGroupCals}>{mealCals} kcal</span>
                </div>
                {items.length === 0 ? (
                  <p className={styles.emptyMeal}>Nothing logged yet</p>
                ) : items.map(entry => (
                  <div key={entry.id} className={styles.logEntry}>
                    <div className={styles.entryInfo}>
                      <div className={styles.entryName}>{entry.name}</div>
                      <div className={styles.entrySub}>
                        {entry.servings}× {entry.serving_size} · P:{entry.protein_g}g C:{entry.carbs_g}g F:{entry.fat_g}g
                      </div>
                    </div>
                    <div className={styles.entryRight}>
                      <span className={styles.entryCals}>{entry.calories} kcal</span>
                      <button
                        className={styles.deleteBtn}
                        onClick={() => handleDelete(meal, entry.id, entry)}
                        title="Remove"
                      >✕</button>
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {/* Create custom food */}
      <div className={styles.customSection}>
        <button className={styles.customToggle} onClick={() => setCustomOpen(o => !o)}>
          <span>+ Create Custom Food</span>
          <span>{customOpen ? '▲' : '▼'}</span>
        </button>
        {customOpen && (
          <form className={styles.customForm} onSubmit={submitCustom}>
            <div className={styles.fullWidth}>
              <label className={styles.fieldLabel}>Food Name *</label>
              <input required placeholder="e.g. My Protein Shake" value={custom.name}
                onChange={e => setCustom(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div className={styles.fullWidth}>
              <label className={styles.fieldLabel}>Serving Size *</label>
              <input required placeholder="e.g. 1 scoop (30g)" value={custom.serving_size}
                onChange={e => setCustom(p => ({ ...p, serving_size: e.target.value }))} />
            </div>
            <div>
              <label className={styles.fieldLabel}>Calories *</label>
              <input required type="number" min="0" placeholder="kcal" value={custom.calories}
                onChange={e => setCustom(p => ({ ...p, calories: e.target.value }))} />
            </div>
            <div>
              <label className={styles.fieldLabel}>Protein (g) *</label>
              <input required type="number" min="0" step="0.1" value={custom.protein_g}
                onChange={e => setCustom(p => ({ ...p, protein_g: e.target.value }))} />
            </div>
            <div>
              <label className={styles.fieldLabel}>Carbs (g) *</label>
              <input required type="number" min="0" step="0.1" value={custom.carbs_g}
                onChange={e => setCustom(p => ({ ...p, carbs_g: e.target.value }))} />
            </div>
            <div>
              <label className={styles.fieldLabel}>Fat (g) *</label>
              <input required type="number" min="0" step="0.1" value={custom.fat_g}
                onChange={e => setCustom(p => ({ ...p, fat_g: e.target.value }))} />
            </div>
            <div className={styles.fullWidth}>
              <button type="submit" className={styles.submitBtn}>Save & Add to Log</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
