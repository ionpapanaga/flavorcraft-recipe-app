import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Clock,
  Users,
  ShoppingBasket,
  Star,
  Check,
  Minus,
  Plus,
  Trash2,
  Send
} from 'lucide-react';

export default function RecipeWorkspace({
  recipe,
  onBackMobile,
  onSyncGrocery,
  onAddReview,
  onDeleteRecipe
}) {
  const [servings, setServings] = useState(2);
  const [checkedSteps, setCheckedSteps] = useState([]);
  const [syncMessage, setSyncMessage] = useState('');
  const [revAuthor, setRevAuthor] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revNote, setRevNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (recipe) {
      setServings(recipe.baseServings);
      setCheckedSteps([]);
      setSyncMessage('');
    }
  }, [recipe?.id]);

  if (!recipe) {
    return (
      <section className="workspace-empty">
        <h2>Select a recipe to start cooking</h2>
        <p>Scale servings dynamically, check off steps, and sync ingredients to your grocery list.</p>
      </section>
    );
  }

  const ratio = servings / recipe.baseServings;

  const formatAmount = (val) => {
    const scaled = val * ratio;
    return Number.isInteger(scaled) ? scaled : Number(scaled.toFixed(1));
  };

  const toggleStep = (idx) => {
    setCheckedSteps((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleAddToGrocery = async () => {
    const scaledItems = recipe.ingredients.map((ing) => ({
      item: ing.item,
      amount: formatAmount(ing.amount),
      unit: ing.unit
    }));
    await onSyncGrocery(scaledItems, recipe.name);
    setSyncMessage(`Added ${scaledItems.length} scaled ingredients to your Grocery List!`);
    setTimeout(() => setSyncMessage(''), 3500);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!revNote.trim()) return;
    setSubmitting(true);
    try {
      await onAddReview(recipe.id, {
        author: revAuthor,
        rating: revRating,
        note: revNote
      });
      setRevNote('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="recipe-workspace" aria-label="Active recipe details">
      <button type="button" className="back-mobile-btn" onClick={onBackMobile}>
        <ArrowLeft size={16} /> Back to Recipes
      </button>

      <div className="workspace-banner" style={{ borderLeftColor: recipe.accentColor }}>
        <div className="banner-badges">
          <span className="tag-soft">{recipe.cuisine}</span>
          <span className="tag-diet">{recipe.diet}</span>
          <span className="tag-soft">{recipe.difficulty}</span>
        </div>
        <h2>{recipe.name}</h2>
        <p className="workspace-tagline">{recipe.tagline}</p>

        <div className="workspace-stats">
          <span><Clock size={15} /> {recipe.prepMinutes} mins</span>
          <span><Users size={15} /> By {recipe.chef}</span>
          <span>
            <Star size={15} fill={recipe.averageRating > 0 ? 'currentColor' : 'none'} />{' '}
            {recipe.averageRating > 0 ? `${recipe.averageRating} (${recipe.reviewCount})` : 'No ratings yet'}
          </span>
        </div>
      </div>

      {/* Interactive Serving Scaler + Grocery Sync */}
      <div className="scaler-bar">
        <div className="scaler-controls">
          <span className="scaler-label">Servings</span>
          <div className="stepper">
            <button
              type="button"
              onClick={() => setServings((s) => Math.max(1, s - 1))}
              aria-label="Decrease servings"
            >
              <Minus size={14} />
            </button>
            <strong>{servings}</strong>
            <button
              type="button"
              onClick={() => setServings((s) => Math.min(12, s + 1))}
              aria-label="Increase servings"
            >
              <Plus size={14} />
            </button>
          </div>
        </div>

        <button type="button" className="btn-olive" onClick={handleAddToGrocery}>
          <ShoppingBasket size={16} />
          <span>Add Scaled Ingredients to Grocery List</span>
        </button>
      </div>

      {syncMessage && <div className="toast-banner" role="status">{syncMessage}</div>}

      <div className="workspace-columns">
        {/* Scaled Ingredients */}
        <div className="ws-card">
          <h3>Ingredients ({servings} servings)</h3>
          <ul className="ingredient-list">
            {recipe.ingredients.map((ing, idx) => (
              <li key={idx} className="ingredient-row">
                <span>{ing.item}</span>
                <strong>{formatAmount(ing.amount)} {ing.unit}</strong>
              </li>
            ))}
          </ul>
        </div>

        {/* Interactive Step-by-Step Cooking Checklist */}
        <div className="ws-card">
          <h3>Cooking Steps ({checkedSteps.length}/{recipe.steps.length} done)</h3>
          <ol className="steps-list">
            {recipe.steps.map((step, idx) => {
              const done = checkedSteps.includes(idx);
              return (
                <li
                  key={idx}
                  className={`step-row ${done ? 'done' : ''}`}
                  onClick={() => toggleStep(idx)}
                >
                  <span className="step-check" aria-hidden="true">
                    {done ? <Check size={13} /> : idx + 1}
                  </span>
                  <p>{step}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* Ratings & Tasting Notes */}
      <div className="ws-card reviews-card">
        <h3>Tasting Notes &amp; Ratings ({recipe.reviews.length})</h3>

        {recipe.reviews.length === 0 ? (
          <p className="muted-copy">Be the first to rate this recipe!</p>
        ) : (
          <ul className="reviews-list">
            {recipe.reviews.map((rev) => (
              <li key={rev.id} className="review-item">
                <div className="review-top">
                  <strong>{rev.author}</strong>
                  <span className="star-score">
                    {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
                  </span>
                </div>
                <p>{rev.note}</p>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={handleReviewSubmit} className="review-form">
          <div className="review-inputs-row">
            <input
              type="text"
              value={revAuthor}
              onChange={(e) => setRevAuthor(e.target.value)}
              placeholder="Your name (optional)"
              aria-label="Reviewer name"
            />
            <select
              value={revRating}
              onChange={(e) => setRevRating(Number(e.target.value))}
              aria-label="Star rating"
            >
              <option value={5}>5 Stars — Amazing</option>
              <option value={4}>4 Stars — Great</option>
              <option value={3}>3 Stars — Good</option>
              <option value={2}>2 Stars — Fair</option>
              <option value={1}>1 Star — Needs work</option>
            </select>
          </div>
          <div className="review-submit-row">
            <input
              type="text"
              required
              minLength={3}
              value={revNote}
              onChange={(e) => setRevNote(e.target.value)}
              placeholder="Share a tip or tasting note..."
              aria-label="Tasting note"
            />
            <button type="submit" className="btn-olive" disabled={submitting}>
              <Send size={14} /> Post
            </button>
          </div>
        </form>
      </div>

      <div className="workspace-footer-actions">
        <button
          type="button"
          className="btn-delete"
          onClick={() => onDeleteRecipe(recipe.id)}
        >
          <Trash2 size={15} /> Delete Recipe
        </button>
      </div>
    </section>
  );
}
