import React, { useState } from 'react';
import { X } from 'lucide-react';

export default function SubmitRecipeModal({ isOpen, onClose, onCreate }) {
  const [form, setForm] = useState({
    name: '',
    tagline: '',
    cuisine: 'Mediterranean',
    diet: 'Vegetarian',
    prepMinutes: 25,
    baseServings: 2,
    difficulty: 'Easy',
    chef: '',
    ingredientsText: 'Pasta, 200, g\nCherry tomatoes, 150, g\nOlive oil, 2, tbsp',
    stepsText: 'Boil pasta in salted water until al dente.\nSaute cherry tomatoes in olive oil and toss with pasta.'
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const ingredients = form.ingredientsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [item, amount = '1', unit = 'pcs'] = line.split(',').map((s) => s.trim());
          return { item, amount: Number(amount) || 1, unit };
        });

      const steps = form.stepsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      await onCreate({
        name: form.name,
        tagline: form.tagline,
        cuisine: form.cuisine,
        diet: form.diet,
        prepMinutes: Number(form.prepMinutes),
        baseServings: Number(form.baseServings),
        difficulty: form.difficulty,
        chef: form.chef,
        ingredients,
        steps
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="overlay-backdrop center-modal" onClick={onClose} role="dialog" aria-modal="true" aria-label="Add new recipe">
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>Share a New Recipe</h2>
          <button type="button" className="icon-round" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="recipe-form">
          {error && <div className="error-box" role="alert">{error}</div>}

          <div className="f-group">
            <label htmlFor="r-name">Recipe Name *</label>
            <input
              id="r-name"
              type="text"
              required
              minLength={3}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Garlic Butter Mushroom Pasta"
            />
          </div>

          <div className="f-group">
            <label htmlFor="r-tag">Short Tagline</label>
            <input
              id="r-tag"
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              placeholder="One-line description of the dish"
            />
          </div>

          <div className="f-grid-3">
            <div className="f-group">
              <label htmlFor="r-cuisine">Cuisine</label>
              <select
                id="r-cuisine"
                value={form.cuisine}
                onChange={(e) => setForm({ ...form, cuisine: e.target.value })}
              >
                <option value="Mediterranean">Mediterranean</option>
                <option value="Asian">Asian</option>
                <option value="Indian">Indian</option>
                <option value="Mexican">Mexican</option>
              </select>
            </div>

            <div className="f-group">
              <label htmlFor="r-diet">Diet</label>
              <select
                id="r-diet"
                value={form.diet}
                onChange={(e) => setForm({ ...form, diet: e.target.value })}
              >
                <option value="Vegetarian">Vegetarian</option>
                <option value="Vegan">Vegan</option>
                <option value="High-Protein">High-Protein</option>
                <option value="Gluten-Free">Gluten-Free</option>
              </select>
            </div>

            <div className="f-group">
              <label htmlFor="r-time">Prep (mins)</label>
              <input
                id="r-time"
                type="number"
                min={5}
                max={240}
                value={form.prepMinutes}
                onChange={(e) => setForm({ ...form, prepMinutes: e.target.value })}
              />
            </div>
          </div>

          <div className="f-group">
            <label htmlFor="r-ing">Ingredients (one per line: Name, Amount, Unit)</label>
            <textarea
              id="r-ing"
              rows={3}
              required
              value={form.ingredientsText}
              onChange={(e) => setForm({ ...form, ingredientsText: e.target.value })}
            />
          </div>

          <div className="f-group">
            <label htmlFor="r-steps">Cooking Steps (one step per line)</label>
            <textarea
              id="r-steps"
              rows={3}
              required
              value={form.stepsText}
              onChange={(e) => setForm({ ...form, stepsText: e.target.value })}
            />
          </div>

          <div className="f-group">
            <label htmlFor="r-chef">Chef Name</label>
            <input
              id="r-chef"
              type="text"
              value={form.chef}
              onChange={(e) => setForm({ ...form, chef: e.target.value })}
              placeholder="Your name"
            />
          </div>

          <div className="modal-foot">
            <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-olive" disabled={saving}>
              {saving ? 'Saving...' : 'Publish Recipe'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
