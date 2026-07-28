import React from 'react';
import { Link } from 'react-router-dom';
import { formatMoney } from '../App';
import { useStore } from '../main';

const imagePositions = { 1: '86% 66%', 2: '59% 68%', 3: '78% 92%', 4: '61% 35%', 5: '91% 38%', 6: '68% 50%' };

export default function Cart() {
  const { cart, updateQuantity, removeFromCart } = useStore();
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const remaining = Math.max(0, 2000 - subtotal);

  if (!cart.length) return <div className="empty-state cart-empty"><span className="empty-icon">◇</span><span className="eyebrow">Your bag</span><h1>Nothing here just yet.</h1><p>Explore considered tech essentials made to improve your everyday.</p><Link className="button button-inline" to="/">Explore the collection</Link></div>;

  return <section className="page-section">
    <div className="page-heading"><div><span className="eyebrow">Your selection</span><h1>Shopping bag <small>({cart.reduce((sum, item) => sum + item.quantity, 0)})</small></h1></div><Link to="/">← Continue shopping</Link></div>
    <div className="cart-layout">
      <div className="cart-list">{cart.map(item => <article className="cart-item" key={item.id}>
        <img src="/images/nexora-hero.png" style={{ objectPosition: imagePositions[item.id] }} alt="" />
        <div className="cart-details"><span>{item.category}</span><h2>{item.name}</h2><p>{formatMoney(item.price)} each</p><button onClick={() => removeFromCart(item.id)}>Remove</button></div>
        <label className="quantity">Qty<select aria-label={`Quantity for ${item.name}`} value={item.quantity} onChange={event => updateQuantity(item.id, event.target.value)}>{Array.from({ length: Math.min(5, item.stock) }, (_, index) => <option key={index + 1}>{index + 1}</option>)}</select></label>
        <strong>{formatMoney(item.price * item.quantity)}</strong>
      </article>)}</div>
      <aside className="summary">
        <h2>Order summary</h2>
        {remaining > 0 ? <div className="delivery-progress"><p>Add <strong>{formatMoney(remaining)}</strong> for free delivery</p><span><i style={{ width: `${Math.min(100, subtotal / 20)}%` }} /></span></div> : <div className="free-delivery">✓ You’ve unlocked free delivery</div>}
        <div className="summary-row"><span>Subtotal</span><strong>{formatMoney(subtotal)}</strong></div>
        <div className="summary-row muted"><span>Delivery</span><span>Calculated at checkout</span></div>
        <div className="summary-total"><span>Estimated total</span><strong>{formatMoney(subtotal)}</strong></div>
        <Link className="button checkout-button" to="/checkout">Go to secure checkout <span>→</span></Link>
        <div className="secure-note">⌾ Secure checkout · Easy returns</div>
      </aside>
    </div>
  </section>;
}
