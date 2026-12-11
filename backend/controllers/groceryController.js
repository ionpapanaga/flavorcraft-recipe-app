import crypto from 'crypto';
import { readStore, writeStore } from '../store/fileRepo.js';

export async function getGroceryList(req, res, next) {
  try {
    const store = await readStore();
    res.json({ items: store.groceryList });
  } catch (err) {
    next(err);
  }
}

/**
 * Adds scaled ingredients from a recipe into the persistent grocery list,
 * merging quantities if the same item & unit already exists.
 */
export async function syncIngredients(req, res, next) {
  try {
    const { items, source } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'No ingredients provided.' });
    }

    const store = await readStore();
    for (const ing of items) {
      const existing = store.groceryList.find(
        (g) =>
          g.item.toLowerCase() === String(ing.item).toLowerCase() &&
          g.unit.toLowerCase() === String(ing.unit).toLowerCase() &&
          !g.checked
      );
      if (existing) {
        existing.amount = Number((existing.amount + Number(ing.amount)).toFixed(2));
      } else {
        store.groceryList.unshift({
          id: `g-${crypto.randomBytes(3).toString('hex')}`,
          item: String(ing.item).trim(),
          amount: Number(Number(ing.amount).toFixed(2)),
          unit: String(ing.unit || 'pcs').trim(),
          checked: false,
          source: source || 'Custom'
        });
      }
    }

    await writeStore(store);
    res.status(201).json({ items: store.groceryList });
  } catch (err) {
    next(err);
  }
}

export async function toggleGroceryItem(req, res, next) {
  try {
    const store = await readStore();
    const target = store.groceryList.find((g) => g.id === req.params.id);
    if (!target) {
      return res.status(404).json({ error: 'Grocery item not found.' });
    }
    target.checked = !target.checked;
    await writeStore(store);
    res.json({ items: store.groceryList });
  } catch (err) {
    next(err);
  }
}

export async function removeGroceryItem(req, res, next) {
  try {
    const store = await readStore();
    store.groceryList = store.groceryList.filter((g) => g.id !== req.params.id);
    await writeStore(store);
    res.json({ items: store.groceryList });
  } catch (err) {
    next(err);
  }
}

export async function clearCheckedGrocery(req, res, next) {
  try {
    const store = await readStore();
    store.groceryList = store.groceryList.filter((g) => !g.checked);
    await writeStore(store);
    res.json({ items: store.groceryList });
  } catch (err) {
    next(err);
  }
}
