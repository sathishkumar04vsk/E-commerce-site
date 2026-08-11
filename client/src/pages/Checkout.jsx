import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { formatMoney } from '../App';
import { useStore } from '../main';
import { validateAddress } from '../validation';

export default function Checkout() {
  const { cart, clearCart, notify } = useStore();
  const navigate = useNavigate();
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const [address, setAddress] = useState({ name: '', line1: '', city: '', postalCode: '', phone: '' });
  const [errors, setErrors] = useState({});
  const [paymentMethod, setPayment] = useState('COD');
  const [coupon, setCoupon] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponMessage, setCouponMessage] = useState(null);
  const [serverError, setServerError] = useState('');
  const [applying, setApplying] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const tax = Math.round(subtotal * .18 * 100) / 100;
  const delivery = subtotal >= 2000 ? 0 : 99;
  const total = subtotal + tax + delivery - discount - 100;

  const changeAddress = event => {
    const { name, value } = event.target;
    const cleanValue = name === 'postalCode' || name === 'phone' ? value.replace(/\D/g, '') : value;
    setAddress(current => ({ ...current, [name]: cleanValue }));
    if (errors[name]) setErrors(current => ({ ...current, [name]: '' }));
  };

  async function applyCoupon() {
    const code = coupon.trim().toUpperCase();
    if (!code) return setCouponMessage({ type: 'error', text: 'Enter a coupon code first.' });
    setApplying(true); setCouponMessage(null);
    try {
      const result = await api('/coupons/validate', { method: 'POST', body: JSON.stringify({ code, subtotal }) });
      setCoupon(code); setAppliedCoupon(result.code); setDiscount(result.discount);
      setCouponMessage({ type: 'success', text: `${result.code} saved you ${formatMoney(result.discount)}.` });
    } catch (error) {
      setAppliedCoupon(''); setDiscount(0);
      setCouponMessage({ type: 'error', text: error.message });
    } finally { setApplying(false); }
  }

  async function place(event) {
    event.preventDefault();
    const nextErrors = validateAddress(address);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      document.querySelector('.invalid input')?.focus();
      return;
    }
    setSubmitting(true); setServerError('');
    try {
      const order = await api('/orders', { method: 'POST', body: JSON.stringify({
        items: cart.map(item => ({ productId: item.id, quantity: item.quantity })),
        address, paymentMethod, couponCode: appliedCoupon || null
      }) });
      clearCart();
      notify(`Order ${order.id} is confirmed.`);
      navigate('/orders');
    } catch (error) {
      setServerError(error.message);
      notify(error.message, 'error');
    } finally { setSubmitting(false); }
  }

  if (!cart.length) return <div className="empty-state"><h1>Your bag is empty.</h1><p>Add something you love before checking out.</p><Link className="button button-inline" to="/">Shop the collection</Link></div>;

  return <section className="page-section checkout-page">
    <div className="checkout-head"><Link to="/cart">← Back to bag</Link><div><span>Bag</span><i /><strong>Delivery & payment</strong><i /><span>Confirmation</span></div><span>⌾ Secure checkout</span></div>
    <div className="page-heading"><div><span className="eyebrow">Almost yours</span><h1>Checkout</h1></div></div>
    <form className="checkout-layout" onSubmit={place} noValidate>
      <div className="checkout-main">
        <section className="checkout-card"><div className="checkout-title"><span>1</span><div><h2>Delivery details</h2><p>Where should we send your order?</p></div></div>
          <div className="field-grid">
            <label className={errors.name ? 'field invalid full' : 'field full'}>Full name<input name="name" autoComplete="name" value={address.name} onChange={changeAddress} placeholder="Recipient’s full name" aria-invalid={!!errors.name} />{errors.name && <span className="field-error">! {errors.name}</span>}</label>
            <label className={errors.phone ? 'field invalid' : 'field'}>Mobile number<input name="phone" inputMode="numeric" autoComplete="tel" maxLength="10" value={address.phone} onChange={changeAddress} placeholder="10-digit mobile number" aria-invalid={!!errors.phone} />{errors.phone && <span className="field-error">! {errors.phone}</span>}</label>
            <label className={errors.postalCode ? 'field invalid' : 'field'}>PIN code<input name="postalCode" inputMode="numeric" autoComplete="postal-code" maxLength="6" value={address.postalCode} onChange={changeAddress} placeholder="6-digit PIN code" aria-invalid={!!errors.postalCode} />{errors.postalCode && <span className="field-error">! {errors.postalCode}</span>}</label>
            <label className={errors.line1 ? 'field invalid full' : 'field full'}>Street address<input name="line1" autoComplete="street-address" value={address.line1} onChange={changeAddress} placeholder="House number, street, area" aria-invalid={!!errors.line1} />{errors.line1 && <span className="field-error">! {errors.line1}</span>}</label>
            <label className={errors.city ? 'field invalid' : 'field'}>City<input name="city" autoComplete="address-level2" value={address.city} onChange={changeAddress} placeholder="City" aria-invalid={!!errors.city} />{errors.city && <span className="field-error">! {errors.city}</span>}</label>
          </div>
        </section>
        <section className="checkout-card"><div className="checkout-title"><span>2</span><div><h2>Payment method</h2><p>Choose how you’d like to pay.</p></div></div>
          <div className="payment-options">
            <label className={paymentMethod === 'COD' ? 'selected' : ''}><input type="radio" name="payment" checked={paymentMethod === 'COD'} onChange={() => setPayment('COD')} /><span className="payment-icon">₹</span><span><strong>Cash on delivery</strong><small>Pay when your order arrives</small></span><i /></label>
            <label className={paymentMethod === 'CARD' ? 'selected' : ''}><input type="radio" name="payment" checked={paymentMethod === 'CARD'} onChange={() => setPayment('CARD')} /><span className="payment-icon">▣</span><span><strong>Test card</strong><small>Secure simulated card payment</small></span><i /></label>
          </div>
        </section>
        {serverError && <div className="inline-alert" role="alert"><strong>Your order wasn’t placed.</strong><span>{serverError} Your bag is safe—please review and try again.</span></div>}
      </div>
      <aside className="summary checkout-summary">
        <h2>Order summary</h2>
        <div className="mini-items">{cart.map(item => <div key={item.id}><span>{item.quantity}×</span><p><strong>{item.name}</strong><small>{formatMoney(item.price)} each</small></p><b>{formatMoney(item.price * item.quantity)}</b></div>)}</div>
        <div className="coupon"><input aria-label="Coupon code" placeholder="Coupon code" value={coupon} maxLength="20" onChange={event => { setCoupon(event.target.value.toUpperCase().replace(/\s/g, '')); setCouponMessage(null); }} /><button type="button" disabled={applying} onClick={applyCoupon}>{applying ? 'Checking…' : 'Apply'}</button></div>
        {couponMessage && <p className={`coupon-message ${couponMessage.type}`}>{couponMessage.type === 'success' ? '✓' : '!'} {couponMessage.text}</p>}
        <div className="summary-row"><span>Subtotal</span><span>{formatMoney(subtotal)}</span></div>
        <div className="summary-row"><span>GST (18%)</span><span>{formatMoney(tax)}</span></div>
        <div className="summary-row"><span>Delivery</span><span className={delivery === 0 ? 'free' : ''}>{delivery === 0 ? 'FREE' : formatMoney(delivery)}</span></div>
        {discount > 0 && <div className="summary-row discount"><span>Coupon discount</span><span>−{formatMoney(discount)}</span></div>}
        <div className="summary-total"><span>Total</span><strong>{formatMoney(total)}</strong></div>
        <button className="checkout-button" disabled={submitting}>{submitting ? <><span className="spinner" />Placing your order…</> : <>Place order <span>→</span></>}</button>
        <p className="terms-note">By placing your order, you agree to our terms and returns policy.</p>
      </aside>
    </form>
  </section>;
}
