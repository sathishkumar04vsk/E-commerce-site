import { useEffect, useState } from 'react';
import { api } from '../api';
import { useStore } from '../main';
import React from 'react';
export default function Home(){
 const [products,setProducts]=useState([]),[q,setQ]=useState(''),[category,setCategory]=useState(''),[error,setError]=useState(''); const {addToCart}=useStore();
 useEffect(()=>{api(`/products?q=${encodeURIComponent(q)}&category=${encodeURIComponent(category)}`).then(setProducts).catch(e=>setError(e.message));},[q,category]);
 return <section><div className="hero"><h1>Testing-friendly e-commerce application</h1><p>Explore products, cart, coupons, checkout, APIs, storage and order history.</p></div>
 <div className="filters"><input aria-label="Search products" placeholder="Search products" value={q} onChange={e=>setQ(e.target.value)}/><select aria-label="Category" value={category} onChange={e=>setCategory(e.target.value)}><option value="">All categories</option><option>Accessories</option><option>Audio</option><option>Office</option></select></div>
 {error && <p className="error">{error}</p>}<div className="grid">{products.map(p=><article className="card" key={p.id}><div className="product-art">{p.name.charAt(0)}</div><span className="pill">{p.category}</span><h2>{p.name}</h2><p>{p.description}</p><p>⭐ {p.rating}</p><div className="row"><strong>₹{p.price}</strong><span>{p.stock ? `${p.stock} in stock` : 'Out of stock'}</span></div><button disabled={!p.stock} onClick={()=>addToCart(p)}>Add to cart</button></article>)}</div></section>
}
