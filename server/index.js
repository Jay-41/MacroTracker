const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/goals', require('./routes/goals'));
app.use('/api/food-log', require('./routes/foodLog'));
app.use('/api/foods', require('./routes/foods'));
app.use('/api/progress', require('./routes/progress'));

const PORT = 3001;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
