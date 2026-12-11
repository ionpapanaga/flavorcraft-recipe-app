import crypto from 'crypto';
import { readStore, writeStore } from '../store/fileRepo.js';

function attachRatingStats(recipe) {
  const count = recipe.reviews.length;
  const averageRating =
    count > 0
      ? Number((recipe.reviews.reduce((sum, r) => sum + r.rating, 0) / count).toFixed(1))
      : 0;
  return { ...recipe, averageRating, reviewCount: count };
}

export async function getRecipes(req, res, next) {
  try {
    const { cuisine, diet, maxTime, search } = req.query;
    const store = await readStore();
    let list = store.recipes.map(attachRatingStats);

    if (cuisine && cuisine !== 'All') {
      list = list.filter((r) => r.cuisine === cuisine);
    }
    if (diet && diet !== 'All') {
      list = list.filter((r) => r.diet === diet);
    }
    if (maxTime && maxTime !== 'All') {
      const limit = Number(maxTime);
      if (!Number.isNaN(limit)) {
        list = list.filter((r) => r.prepMinutes <= limit);
      }
    }
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.tagline.toLowerCase().includes(q) ||
          r.ingredients.some((ing) => ing.item.toLowerCase().includes(q))
      );
    }

    res.json({ total: list.length, recipes: list });
  } catch (err) {
    next(err);
  }
}

export async function createRecipe(req, res, next) {
  try {
    const {
      name,
      tagline,
      cuisine = 'Mediterranean',
      diet = 'Vegetarian',
      prepMinutes = 25,
      baseServings = 2,
      difficulty = 'Easy',
      chef,
      ingredients,
      steps
    } = req.body;

    if (!name || name.trim().length < 3) {
      return res.status(400).json({ error: 'Recipe name must be at least 3 characters.' });
    }
    if (!Array.isArray(ingredients) || ingredients.length === 0) {
      return res.status(400).json({ error: 'Please include at least one ingredient.' });
    }
    if (!Array.isArray(steps) || steps.length === 0) {
      return res.status(400).json({ error: 'Please include at least one cooking step.' });
    }

    const palette = ['#3f6212', '#b45309', '#be123c', '#047857', '#c2410c'];
    const store = await readStore();
    const created = {
      id: `rec-${crypto.randomBytes(3).toString('hex')}`,
      name: name.trim(),
      tagline: tagline && tagline.trim() ? tagline.trim() : 'Homemade recipe shared on FlavorCraft.',
      cuisine,
      diet,
      prepMinutes: Number(prepMinutes) || 25,
      baseServings: Number(baseServings) || 2,
      difficulty,
      chef: chef && chef.trim() ? chef.trim() : 'Home Cook',
      accentColor: palette[store.recipes.length % palette.length],
      ingredients: ingredients.map((ing) => ({
        item: String(ing.item).trim(),
        amount: Number(ing.amount) || 1,
        unit: String(ing.unit || 'pcs').trim()
      })),
      steps: steps.map((s) => String(s).trim()).filter(Boolean),
      reviews: [],
      createdAt: new Date().toISOString()
    };

    store.recipes.unshift(created);
    await writeStore(store);
    res.status(201).json(attachRatingStats(created));
  } catch (err) {
    next(err);
  }
}

export async function addReview(req, res, next) {
  try {
    const { author, rating, note } = req.body;
    const score = Number(rating);

    if (Number.isNaN(score) || score < 1 || score > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
    }
    if (!note || note.trim().length < 3) {
      return res.status(400).json({ error: 'Please write a short tasting note (min 3 characters).' });
    }

    const store = await readStore();
    const recipe = store.recipes.find((r) => r.id === req.params.id);
    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found.' });
    }

    recipe.reviews.unshift({
      id: `rev-${crypto.randomBytes(3).toString('hex')}`,
      author: author && author.trim() ? author.trim() : 'Food Lover',
      rating: score,
      note: note.trim(),
      createdAt: new Date().toISOString()
    });

    await writeStore(store);
    res.status(201).json(attachRatingStats(recipe));
  } catch (err) {
    next(err);
  }
}

export async function deleteRecipe(req, res, next) {
  try {
    const store = await readStore();
    const before = store.recipes.length;
    store.recipes = store.recipes.filter((r) => r.id !== req.params.id);
    if (store.recipes.length === before) {
      return res.status(404).json({ error: 'Recipe not found.' });
    }
    await writeStore(store);
    res.json({ removed: true, id: req.params.id });
  } catch (err) {
    next(err);
  }
}
