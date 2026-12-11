import React, { useState, useEffect, useCallback } from 'react';
import { UtensilsCrossed, ShoppingBasket, Plus, Sun, Moon } from 'lucide-react';
import { recipeApi, groceryApi } from './lib/api.js';
import { useTheme } from './hooks/useTheme.js';
import CatalogRail from './views/CatalogRail.jsx';
import RecipeWorkspace from './views/RecipeWorkspace.jsx';
import GroceryDrawer from './views/GroceryDrawer.jsx';
import SubmitRecipeModal from './views/SubmitRecipeModal.jsx';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [recipes, setRecipes] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [groceryItems, setGroceryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    cuisine: 'All',
    diet: 'All',
    maxTime: 'All',
    search: ''
  });

  // On mobile, toggle between catalog list and active recipe view
  const [mobileShowDetail, setMobileShowDetail] = useState(false);
  const [groceryOpen, setGroceryOpen] = useState(false);
  const [submitOpen, setSubmitOpen] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [recRes, grocRes] = await Promise.all([
        recipeApi.list(filters),
        groceryApi.list()
      ]);
      setRecipes(recRes.recipes);
      setGroceryItems(grocRes.items);
      setSelectedRecipe((prev) => {
        if (!prev) return recRes.recipes[0] || null;
        return recRes.recipes.find((r) => r.id === prev.id) || recRes.recipes[0] || null;
      });
    } catch {
      setError('Could not connect to FlavorCraft Express backend on port 4000.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSelectRecipe = (rec) => {
    setSelectedRecipe(rec);
    setMobileShowDetail(true);
  };

  const handleCreateRecipe = async (payload) => {
    const created = await recipeApi.create(payload);
    setRecipes((prev) => [created, ...prev]);
    setSelectedRecipe(created);
    setMobileShowDetail(true);
  };

  const handleAddReview = async (id, payload) => {
    const updated = await recipeApi.addReview(id, payload);
    setRecipes((prev) => prev.map((r) => (r.id === id ? updated : r)));
    setSelectedRecipe(updated);
  };

  const handleDeleteRecipe = async (id) => {
    await recipeApi.remove(id);
    const remaining = recipes.filter((r) => r.id !== id);
    setRecipes(remaining);
    setSelectedRecipe(remaining[0] || null);
    setMobileShowDetail(false);
  };

  const handleSyncGrocery = async (items, source) => {
    const res = await groceryApi.sync(items, source);
    setGroceryItems(res.items);
  };

  const handleToggleGrocery = async (id) => {
    const res = await groceryApi.toggle(id);
    setGroceryItems(res.items);
  };

  const handleRemoveGrocery = async (id) => {
    const res = await groceryApi.remove(id);
    setGroceryItems(res.items);
  };

  const handleClearChecked = async () => {
    const res = await groceryApi.clearChecked();
    setGroceryItems(res.items);
  };

  const pendingGroceryCount = groceryItems.filter((g) => !g.checked).length;

  return (
    <div className="fc-app">
      <header className="fc-topbar">
        <div className="fc-brand">
          <span className="fc-logo" aria-hidden="true">
            <UtensilsCrossed size={18} />
          </span>
          <div>
            <h1>FlavorCraft</h1>
            <span className="fc-sub">Smart Recipe &amp; Meal Planner</span>
          </div>
        </div>

        <div className="fc-top-actions">
          <button
            type="button"
            className="btn-grocery"
            onClick={() => setGroceryOpen(true)}
          >
            <ShoppingBasket size={17} />
            <span>Grocery List</span>
            {pendingGroceryCount > 0 && (
              <span className="grocery-badge">{pendingGroceryCount}</span>
            )}
          </button>

          <button
            type="button"
            className="icon-round"
            onClick={toggleTheme}
            aria-label="Toggle dark/light theme"
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <button
            type="button"
            className="btn-olive"
            onClick={() => setSubmitOpen(true)}
          >
            <Plus size={16} />
            <span className="hide-xs">New Recipe</span>
          </button>
        </div>
      </header>

      {error && <div className="error-box global-error" role="alert">{error}</div>}

      <main className={`master-detail ${mobileShowDetail ? 'show-detail-mobile' : ''}`}>
        <CatalogRail
          recipes={recipes}
          selectedId={selectedRecipe?.id}
          onSelect={handleSelectRecipe}
          filters={filters}
          onFilterChange={(k, v) => setFilters((prev) => ({ ...prev, [k]: v }))}
          loading={loading}
        />

        <RecipeWorkspace
          recipe={selectedRecipe}
          onBackMobile={() => setMobileShowDetail(false)}
          onSyncGrocery={handleSyncGrocery}
          onAddReview={handleAddReview}
          onDeleteRecipe={handleDeleteRecipe}
        />
      </main>

      <GroceryDrawer
        isOpen={groceryOpen}
        items={groceryItems}
        onClose={() => setGroceryOpen(false)}
        onToggle={handleToggleGrocery}
        onRemove={handleRemoveGrocery}
        onClearChecked={handleClearChecked}
      />

      <SubmitRecipeModal
        isOpen={submitOpen}
        onClose={() => setSubmitOpen(false)}
        onCreate={handleCreateRecipe}
      />
    </div>
  );
}
