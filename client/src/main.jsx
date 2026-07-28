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
  const [notice, setNotice] = useState(null);

  useEffect(() => localStorage.setItem('cart', JSON.stringify(cart)), [cart]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 4500);
    return () => clearTimeout(timer);
  }, [notice]);

  const notify = (message, type = 'success') => setNotice({ message, type, id: Date.now() });
  const login = (payload) => {
    localStorage.setItem('token', payload.token);
    localStorage.setItem('user', JSON.stringify(payload.user));
    setUser(payload.user);
    notify(`Welcome${payload.user?.name ? `, ${payload.user.name.split(' ')[0]}` : ''}!`);
  };
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    notify('You have been signed out.', 'info');
  };
  const addToCart = product => {
    if (product.stock < 1) return notify('This item is currently out of stock.', 'error');
    const existing = cart.find(item => item.id === product.id);
    if (existing?.quantity >= Math.min(5, product.stock)) {
      return notify(`You already have the maximum available quantity of ${product.name}.`, 'error');
    }
    setCart(current => {
      const found = current.find(item => item.id === product.id);
      return found
        ? current.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...current, { ...product, quantity: 1 }];
    });
    notify(`${product.name} added to your bag.`);
  };
  const updateQuantity = (id, quantity) => setCart(current => current.map(item =>
    item.id === id ? { ...item, quantity: Math.max(1, Math.min(5, item.stock, Number(quantity))) } : item
  ));
  const removeFromCart = id => {
    const item = cart.find(product => product.id === id);
    setCart(current => current.filter(product => product.id !== id));
    if (item) notify(`${item.name} removed from your bag.`, 'info');
  };
  const clearCart = () => setCart([]);
  const value = useMemo(() => ({
    user, cart, notice, setNotice, notify, login, logout,
    addToCart, updateQuantity, removeFromCart, clearCart
  }), [user, cart, notice]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter><StoreProvider><App /></StoreProvider></BrowserRouter>
  </React.StrictMode>
);
