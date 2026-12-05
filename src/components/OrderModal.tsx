import { useState } from 'react';
import { DRINKS, FOODS, drinkById, type DrinkId, type FoodId } from '../lib/menu';
import { useLibrary } from '../lib/store';
import { useUi } from '../lib/ui';
import { sfx } from '../lib/sfx';
import { Cup } from './Cup';
import { Modal } from './Modal';

export function OrderModal() {
  const { order, placeOrder, clearOrder, name } = useLibrary();
  const { setOrderOpen, toast } = useUi();
  const [drink, setDrink] = useState<DrinkId>(order?.drink ?? 'latte');
  const [food, setFood] = useState<FoodId | undefined>(order?.food);
  const close = () => setOrderOpen(false);

  return (
    <Modal onClose={close} label="The counter" className="order-sheet">
      <p className="eyebrow">the counter</p>
      <h2>what can i get you{name ? `, ${name}` : ''}?</h2>
      <p className="muted">your drink sits next to your book and goes down a sip every page you turn.</p>

      <h3 className="section-label">drinks</h3>
      <div className="menu-grid">
        {DRINKS.map((d) => (
          <button key={d.id} className={`menu-item ${drink === d.id ? 'on' : ''}`} onClick={() => setDrink(d.id)}>
            <Cup drink={d.id} size={54} steam={false} />
            <b>{d.name}</b>
            <small>{d.blurb}</small>
          </button>
        ))}
      </div>

      <h3 className="section-label">something to nibble?</h3>
      <div className="food-row">
        <button className={`food ${!food ? 'on' : ''}`} onClick={() => setFood(undefined)}>
          <span className="food-emoji">🙅</span>
          <small>just the drink</small>
        </button>
        {FOODS.map((f) => (
          <button key={f.id} className={`food ${food === f.id ? 'on' : ''}`} onClick={() => setFood(f.id)}>
            <span className="food-emoji">{f.emoji}</span>
            <small>{f.name}</small>
          </button>
        ))}
      </div>

      <div className="sheet-actions">
        {order && (
          <button
            className="btn ghost"
            onClick={() => {
              clearOrder();
              close();
            }}
          >
            clear my table
          </button>
        )}
        <button
          className="btn primary"
          onClick={() => {
            placeOrder(drink, food);
            sfx.ding();
            toast(`one ${drinkById(drink).name} for ${name || 'you'}!`, '☕');
            close();
          }}
        >
          order up ✨
        </button>
      </div>
    </Modal>
  );
}
