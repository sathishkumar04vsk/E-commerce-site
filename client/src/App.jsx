import { Link, Navigate, Route, Routes } from 'react-router-dom';
import React from 'react';
import { useStore } from './main';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';

function Protected({ children }) { const { user } = useStore(); return user ? children : <Navigate to="/login" replace/>; }

export default function App() {
  const { user, cart, notice, setNotice, logout } = useStore();
  return <div>
    <header><Link className="brand" to="/">TestMart</Link><nav>
      <Link to="/">Products</Link><Link to="/cart">Cart ({cart.reduce((n,i)=>n+i.quantity,0)})</Link>
      {user ? <><Link to="/orders">Orders</Link><button className="link" onClick={logout}>Logout</button></> : <><Link to="/login">Login</Link><Link to="/register">Register</Link></>}
    </nav></header>
    {notice && <div className="notice" role="status">{notice}<button onClick={()=>setNotice('')}>×</button></div>}
    <main><Routes>
      <Route path="/" element={<Home/>}/><Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/><Route path="/cart" element={<Cart/>}/>
      <Route path="/checkout" element={<Protected><Checkout/></Protected>}/><Route path="/orders" element={<Protected><Orders/></Protected>}/>
    </Routes></main>
    <footer>Manual Testing Training Project · TestMart</footer>
  </div>;
}
