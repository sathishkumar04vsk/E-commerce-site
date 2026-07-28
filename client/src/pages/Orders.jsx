import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { formatMoney } from '../App';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/orders').then(setOrders).catch(error => setError(error.message)).finally(() => setLoading(false));
  }, []);

  return <section className="page-section">
    <div className="page-heading"><div><span className="eyebrow">Your account</span><h1>Order history</h1><p>Track current orders and revisit past purchases.</p></div><Link to="/">Continue shopping →</Link></div>
    {error && <div className="inline-alert" role="alert"><strong>We couldn’t load your orders.</strong><span>{error}</span></div>}
    {loading ? <div className="order skeleton-order" /> : !orders.length ? <div className="empty-state compact"><span className="empty-icon">□</span><h2>No orders yet</h2><p>When you place an order, its details and status will appear here.</p><Link className="button button-inline" to="/">Start shopping</Link></div>
      : <div className="orders-list">{orders.map(order => <article className="order" key={order.id}>
        <div className="order-head"><div><span>Order</span><h2>{order.id}</h2><p>{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p></div><span className="status-badge">✓ {order.status}</span></div>
        <div className="order-items">{order.items.map(item => <div key={item.productId}><span className="order-thumb">{item.name.charAt(0)}</span><p><strong>{item.name}</strong><small>Qty {item.quantity} · {formatMoney(item.price)} each</small></p><b>{formatMoney(item.price * item.quantity)}</b></div>)}</div>
        <div className="order-foot"><span>{order.paymentMethod === 'COD' ? 'Cash on delivery' : 'Test card'} · Delivery to {order.address.city}</span><div><small>Total paid</small><strong>{formatMoney(order.total)}</strong></div></div>
      </article>)}</div>}
  </section>;
}
