import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './styles.css';

const StoreContext = createContext(null);
export const useStore = () => useContext(StoreContext);

function StoreProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('cart') || '[]'));
  const [notice, setNotice] = useState('');
  useEffect(() => localStorage.setItem('cart', JSON.stringify(cart)), [cart]);

  const login = (payload) => { localStorage.setItem('token', payload.token); localStorage.setItem('user', JSON.stringify(payload.user)); setUser(payload.user); };
  const logout = () => { localStorage.removeItem('token'); localStorage.removeItem('user'); setUser(null); };
  const addToCart = product => {
    if (product.stock < 1) return setNotice('This product is out of stock');
    setCart(current => {
      const found = current.find(i => i.id === product.id);
      if (found) return current.map(i => i.id === product.id ? { ...i, quantity: Math.min(5, i.quantity + 1) } : i);
      return [...current, { ...product, quantity: 1 }];
    });
    setNotice(`${product.name} added to cart`);
  };
  const updateQuantity = (id, quantity) => setCart(c => c.map(i => i.id === id ? { ...i, quantity: Math.max(1, Math.min(5, Number(quantity))) } : i));
  const removeFromCart = id => setCart(c => c.filter(i => i.id !== id));
  const clearCart = () => setCart([]);
  const value = useMemo(() => ({ user, cart, notice, setNotice, login, logout, addToCart, updateQuantity, removeFromCart, clearCart }), [user, cart, notice]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

createRoot(document.getElementById('root')).render(<BrowserRouter><StoreProvider><App/></StoreProvider></BrowserRouter>);
