import React from 'react';
import { X, CheckSquare, Square, Trash2, ShoppingBasket } from 'lucide-react';

export default function GroceryDrawer({
  isOpen,
  items,
  onClose,
  onToggle,
  onRemove,
  onClearChecked
}) {
  if (!isOpen) return null;

  const checkedCount = items.filter((i) => i.checked).length;

  return (
    <div className="overlay-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Smart Grocery List">
      <aside className="grocery-panel" onClick={(e) => e.stopPropagation()}>
        <div className="grocery-header">
          <div className="grocery-title-group">
            <ShoppingBasket size={20} />
            <h2>Smart Grocery List</h2>
          </div>
          <button type="button" className="icon-round" onClick={onClose} aria-label="Close grocery list">
            <X size={18} />
          </button>
        </div>

        <div className="grocery-body">
          {items.length === 0 ? (
            <div className="status-card">
              Your grocery list is empty. Open any recipe and tap "Add Scaled Ingredients" to populate it automatically.
            </div>
          ) : (
            <ul className="grocery-list">
              {items.map((g) => (
                <li key={g.id} className={`grocery-row ${g.checked ? 'checked' : ''}`}>
                  <button
                    type="button"
                    className="grocery-toggle"
                    onClick={() => onToggle(g.id)}
                    aria-label={`Mark ${g.item} as ${g.checked ? 'unchecked' : 'checked'}`}
                  >
                    {g.checked ? <CheckSquare size={18} /> : <Square size={18} />}
                    <div>
                      <span className="g-name">{g.item}</span>
                      <small className="g-source">{g.source}</small>
                    </div>
                  </button>
                  <div className="grocery-right">
                    <strong>{g.amount} {g.unit}</strong>
                    <button
                      type="button"
                      className="trash-mini"
                      onClick={() => onRemove(g.id)}
                      aria-label={`Remove ${g.item}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {checkedCount > 0 && (
          <div className="grocery-footer">
            <button type="button" className="btn-delete" onClick={onClearChecked}>
              Clear {checkedCount} Checked Item{checkedCount > 1 ? 's' : ''}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
