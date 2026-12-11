import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  getRecipes,
  createRecipe,
  addReview,
  deleteRecipe
} from './controllers/recipeController.js';
import {
  getGroceryList,
  syncIngredients,
  toggleGroceryItem,
  removeGroceryItem,
  clearCheckedGrocery
} from './controllers/groceryController.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// API Health
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'FlavorCraft API', timestamp: new Date().toISOString() });
});

// Recipe endpoints
app.get('/api/recipes', getRecipes);
app.post('/api/recipes', createRecipe);
app.post('/api/recipes/:id/reviews', addReview);
app.delete('/api/recipes/:id', deleteRecipe);

// Smart Grocery List endpoints
app.get('/api/grocery', getGroceryList);
app.post('/api/grocery/sync', syncIngredients);
app.patch('/api/grocery/:id', toggleGroceryItem);
app.delete('/api/grocery/checked', clearCheckedGrocery);
app.delete('/api/grocery/:id', removeGroceryItem);

// Serve built React app in production
const distPath = path.join(__dirname, '../frontend/dist');
app.use(express.static(distPath));
app.get('*', (req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ error: 'API endpoint not found.' });
  }
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) {
      res.status(200).send('FlavorCraft API is active. Start the React frontend with npm run start-dev.');
    }
  });
});

app.use((err, req, res, next) => {
  console.error('[FlavorCraft Error]', err);
  res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`FlavorCraft Express API running on http://localhost:${PORT}`);
});
