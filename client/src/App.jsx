import React from 'react';
import { Link, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { useStore } from './main';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';

export const formatMoney = value => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: Number(value) % 1 ? 2 : 0
}).format(value);

export function Logo() {
  return <span className="logo" aria-label="Nexora home">
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <path d="M10 29V11l20 18V11" />
      <path d="M10 11h8l12 10" />
    </svg>
    <span>Nexora</span>
  </span>;
}

function Icon({ name }) {
  const paths = {
    bag: <><path d="M6 8h12l-1 13H7L6 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    orders: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" /><path d="M9 8h6M9 12h6" /></>
  };
  return <svg className="nav-icon" viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>;
}

function Protected({ children }) {
  const { user } = useStore();
  return user ? children : <Navigate to="/login" replace state={{ message: 'Sign in to continue to checkout.' }} />;
}

function NotFound() {
  return <div className="empty-state">
    <span className="eyebrow">404 · Page not found</span>
    <h1>That page wandered off.</h1>
    <p>The link may be outdated, but the good stuff is still right where you left it.</p>
    <Link className="button button-inline" to="/">Back to shopping</Link>
  </div>;
}

export default function App() {
  const { user, cart, notice, setNotice, logout } = useStore();
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const navClass = ({ isActive }) => isActive ? 'active' : '';

  return <div className="site-shell">
    <div className="announcement">Free delivery on orders over ₹2,000 <span>·</span> 7-day easy returns</div>
    <header className="site-header">
      <Link className="brand" to="/"><Logo /></Link>
      <nav aria-label="Main navigation">
        <NavLink className={navClass} to="/" end>Shop</NavLink>
        {user && <NavLink className={navClass} to="/orders"><Icon name="orders" />Orders</NavLink>}
        <NavLink className={navClass} to="/cart"><Icon name="bag" />Bag <span className="cart-count">{cartCount}</span></NavLink>
        {user
          ? <button className="nav-user" onClick={logout} title="Sign out"><Icon name="user" />Hi, {user.name.split(' ')[0]}</button>
          : <NavLink className={navClass} to="/login"><Icon name="user" />Sign in</NavLink>}
      </nav>
    </header>

    {notice && <div className={`toast toast-${notice.type}`} role={notice.type === 'error' ? 'alert' : 'status'}>
      <span className="toast-icon" aria-hidden="true">{notice.type === 'error' ? '!' : notice.type === 'info' ? 'i' : '✓'}</span>
      <div><strong>{notice.type === 'error' ? 'Something went wrong' : notice.type === 'info' ? 'Heads up' : 'All set'}</strong><span>{notice.message}</span></div>
      <button aria-label="Dismiss notification" onClick={() => setNotice(null)}>×</button>
    </div>}

    <main><Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<Protected><Checkout /></Protected>} />
      <Route path="/orders" element={<Protected><Orders /></Protected>} />
      <Route path="*" element={<NotFound />} />
    </Routes></main>
    <footer>
      <div><Logo /><p>Thoughtful technology for better everyday work.</p></div>
      <div className="footer-links"><Link to="/">Shop</Link><Link to="/orders">Orders</Link><Link to="/cart">Your bag</Link></div>
      <p className="copyright">© {new Date().getFullYear()} Nexora. Built with care.</p>
    </footer>
  </div>;
}
