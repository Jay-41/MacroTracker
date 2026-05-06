import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const getGoals = () => api.get('/goals').then(r => r.data);
export const updateGoals = (data) => api.put('/goals', data).then(r => r.data);

export const getFoodLog = (date) => api.get(`/food-log/${date}`).then(r => r.data);
export const addFoodEntry = (date, body) => api.post(`/food-log/${date}`, body).then(r => r.data);
export const deleteFoodEntry = (date, id) => api.delete(`/food-log/${date}/${id}`).then(r => r.data);
export const getWater = (date) => api.get(`/food-log/${date}/water`).then(r => r.data);
export const updateWater = (date, amount_ml) => api.put(`/food-log/${date}/water`, { amount_ml }).then(r => r.data);

export const searchFoods = (q) => api.get('/foods/search', { params: { q } }).then(r => r.data);
export const createCustomFood = (data) => api.post('/foods/custom', data).then(r => r.data);

export const getWeeklyProgress = () => api.get('/progress/weekly').then(r => r.data);

export function todayStr() {
  return new Date().toISOString().split('T')[0];
}

export function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}
