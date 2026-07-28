import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import { readDb, writeDb } from './store.js';
import { signToken, requireAuth } from './auth.js';

const app = express();
const PORT = Number(process.env.PORT || 4000);
const PRACTICE_BUGS = String(process.env.PRACTICE_BUGS ?? 'false') === 'true';
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

app.disable('x-powered-by');
app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json({ limit: '20kb' }));

const publicUser = ({ password, ...user }) => user;
const money = value => Math.round(Number(value) * 100) / 100;

app.get('/api/health', (req, res) => res.json({ status: 'ok', practiceBugs: PRACTICE_BUGS }));

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(422).json({ message: 'Name, email and password are required' });
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(422).json({ message: 'Enter a valid email address' });
  if (name.trim().length < 2 || name.trim().length > 60) return res.status(422).json({ message: 'Name must contain 2 to 60 characters' });
  if (password.length < 8 || password.length > 64) return res.status(422).json({ message: 'Password must contain 8 to 64 characters' });
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return res.status(422).json({ message: 'Password must include at least one letter and one number' });
  const db = readDb();
  if (db.users.some(u => u.email.toLowerCase() === email.toLowerCase())) return res.status(409).json({ message: 'Email is already registered' });
  const user = { id: Math.max(0, ...db.users.map(u => u.id)) + 1, name: name.trim(), email: email.trim().toLowerCase(), password: await bcrypt.hash(password, 10), role: 'customer', locked: false };
  db.users.push(user);
  writeDb(db);
  res.status(201).json({ user: publicUser(user), token: signToken(user) });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(422).json({ message: 'Email and password are required' });
  const db = readDb();
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: 'Invalid email or password' });
  if (user.locked) return res.status(403).json({ message: 'Account is locked' });
  res.json({ user: publicUser(user), token: signToken(user) });
});

app.get('/api/products', (req, res) => {
  const db = readDb();
  const q = String(req.query.q || '').toLowerCase();
  const category = String(req.query.category || '');
  let products = db.products;
  if (q) products = products.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
  if (category) products = products.filter(p => p.category === category);
  res.json(products);
});

app.get('/api/products/:id', (req, res) => {
  const product = readDb().products.find(p => p.id === Number(req.params.id));
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

app.post('/api/coupons/validate', requireAuth, (req, res) => {
  const { code, subtotal } = req.body;
  const coupon = readDb().coupons.find(c => c.code === String(code || '').trim().toUpperCase());
  if (!coupon) return res.status(404).json({ message: 'Coupon not found' });
  if (!coupon.active) return res.status(422).json({ message: 'Coupon has expired' });
  if (!Number.isFinite(Number(subtotal)) || Number(subtotal) < 0) return res.status(422).json({ message: 'Enter a valid order subtotal' });
  if (Number(subtotal) < coupon.minimum) return res.status(422).json({ message: `Minimum order value is ₹${coupon.minimum}` });
  const discount = coupon.type === 'percent' ? money(Number(subtotal) * coupon.value / 100) : coupon.value;
  res.json({ code: coupon.code, discount: Math.min(discount, Number(subtotal)) });
});

app.post('/api/orders', requireAuth, (req, res) => {
  const { items, address, paymentMethod, couponCode } = req.body;
  if (!Array.isArray(items) || !items.length) return res.status(422).json({ message: 'Cart is empty' });
  if (
    String(address?.name || '').trim().length < 2 ||
    String(address?.line1 || '').trim().length < 5 ||
    String(address?.city || '').trim().length < 2 ||
    !/^\d{6}$/.test(String(address?.postalCode || '')) ||
    !/^[6-9]\d{9}$/.test(String(address?.phone || ''))
  ) return res.status(422).json({ message: 'Review your delivery address, PIN code, and mobile number' });
  if (!['COD', 'CARD'].includes(paymentMethod)) return res.status(422).json({ message: 'Select a valid payment method' });

  const db = readDb();
  let subtotal = 0;
  const orderItems = [];
  for (const item of items) {
    const product = db.products.find(p => p.id === Number(item.productId));
    const quantity = Number(item.quantity);
    if (!product) return res.status(404).json({ message: `Product ${item.productId} not found` });
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 5) return res.status(422).json({ message: 'Quantity must be between 1 and 5' });
    if (product.stock < quantity) return res.status(409).json({ message: `${product.name} has insufficient stock` });
    subtotal += product.price * quantity;
    orderItems.push({ productId: product.id, name: product.name, price: product.price, quantity });
  }

  let discount = 0;
  if (couponCode) {
    const normalizedCoupon = String(couponCode).trim().toUpperCase();
    const coupon = db.coupons.find(c => c.code === normalizedCoupon);
    if (coupon?.active && subtotal >= coupon.minimum) discount = coupon.type === 'percent' ? money(subtotal * coupon.value / 100) : coupon.value;
  }
  const delivery = subtotal >= 2000 ? 0 : 99;
  const tax = money(subtotal * 0.18);
  const total = PRACTICE_BUGS ? money(subtotal + tax + delivery) : money(subtotal + tax + delivery - discount);

  for (const item of orderItems) {
    const product = db.products.find(p => p.id === item.productId);
    product.stock -= item.quantity;
  }

  const order = {
    id: `ORD-${Date.now()}`,
    userId: req.user.id,
    items: orderItems,
    address,
    paymentMethod,
    couponCode: couponCode || null,
    subtotal: money(subtotal),
    discount: money(discount),
    tax,
    delivery,
    total,
    status: 'Confirmed',
    createdAt: new Date().toISOString()
  };
  db.orders.push(order);
  writeDb(db);
  res.status(201).json(order);
});

app.get('/api/orders', requireAuth, (req, res) => {
  const orders = readDb().orders.filter(o => o.userId === req.user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json(orders);
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Unexpected server error' });
});

app.use((req, res) => res.status(404).json({ message: 'API endpoint not found' }));

app.listen(PORT, () => console.log(`API running at http://localhost:${PORT} (practice bugs: ${PRACTICE_BUGS})`));
