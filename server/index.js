const express = require('express');
const cors = require('cors');
const { body, validationResult } = require('express-validator');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// ─── In-memory data store ───────────────────────────────────────────────────

const products = [
  {
    id: 1,
    name: 'Premium Almonds',
    slug: 'premium-almonds',
    category: 'Almonds',
    description: 'California & Mamra varieties – rich in Vitamin E and healthy fats.',
    image: '/images/Almond.jpg',
    price: 1200,
    originalPrice: 1500,
    weight: '500g',
    rating: 4.8,
    reviews: 234,
    inStock: true,
    discount: 20,
    badge: 'Best Seller',
  },
  {
    id: 2,
    name: 'Pure Himalayan Shilajit',
    slug: 'pure-shilajit',
    category: 'Shilajit',
    description: 'Authentic Himalayan Gold Resin – lab-tested for fulvic acid content.',
    image: '/images/shilajit.jpg',
    price: 3500,
    originalPrice: 4200,
    weight: '30g',
    rating: 4.9,
    reviews: 567,
    inStock: true,
    discount: 17,
    badge: 'Premium',
  },
  {
    id: 3,
    name: 'Cashew Nuts W240',
    slug: 'cashew-nuts',
    category: 'Cashews',
    description: 'Whole & broken varieties – creamy, crunchy, and naturally sweet.',
    image: '/images/Cashew_Nuts.jpg',
    price: 950,
    originalPrice: 1100,
    weight: '500g',
    rating: 4.7,
    reviews: 189,
    inStock: true,
    discount: 14,
    badge: null,
  },
  {
    id: 4,
    name: 'Premium Raisins',
    slug: 'premium-raisins',
    category: 'Raisins',
    description: 'Afghan & Indian varieties – naturally sun-dried, no added sugar.',
    image: '/images/Raisins.jpg',
    price: 450,
    originalPrice: 550,
    weight: '500g',
    rating: 4.6,
    reviews: 142,
    inStock: true,
    discount: 18,
    badge: 'New',
  },
  {
    id: 5,
    name: 'Kashmir Walnuts',
    slug: 'kashmir-walnuts',
    category: 'Walnuts',
    description: 'Kashmir & inshell varieties – brain-boosting omega-3 powerhouse.',
    image: '/images/Walnuts.jpg',
    price: 1100,
    originalPrice: 1400,
    weight: '500g',
    rating: 4.8,
    reviews: 312,
    inStock: true,
    discount: 21,
    badge: 'Best Seller',
  },
  {
    id: 6,
    name: 'Iranian Pistachios',
    slug: 'iranian-pistachios',
    category: 'Pistachios',
    description: 'Iranian & Afghan varieties – antioxidant-rich, roasted to perfection.',
    image: '/images/Pistachios.jpg',
    price: 1800,
    originalPrice: 2200,
    weight: '500g',
    rating: 4.7,
    reviews: 203,
    inStock: true,
    discount: 18,
    badge: null,
  },
  {
    id: 7,
    name: 'Medjool Dates',
    slug: 'medjool-dates',
    category: 'Dates',
    description: 'Medjool & Ajwa varieties – nature\'s candy, packed with minerals.',
    image: '/images/Dates.jpg',
    price: 1350,
    originalPrice: 1600,
    weight: '500g',
    rating: 4.9,
    reviews: 421,
    inStock: true,
    discount: 16,
    badge: 'Premium',
  },
  {
    id: 8,
    name: 'Premium Gift Hamper',
    slug: 'gift-hamper',
    category: 'Gift Hampers',
    description: 'Curated premium boxes – perfect for Eid, weddings, and corporate gifting.',
    image: '/images/Gift_Hampers.jpg',
    price: 2800,
    originalPrice: 3500,
    weight: 'Assorted',
    rating: 4.8,
    reviews: 98,
    inStock: true,
    discount: 20,
    badge: 'Limited',
  },
];

let cart = [];
let users = [];
let orders = [];

// ─── Products API ────────────────────────────────────────────────────────────

app.get('/api/products', (req, res) => {
  const { category, minPrice, maxPrice, sort, search } = req.query;
  let filtered = [...products];

  if (category && category !== 'All') {
    filtered = filtered.filter(p => p.category === category);
  }
  if (minPrice) filtered = filtered.filter(p => p.price >= Number(minPrice));
  if (maxPrice) filtered = filtered.filter(p => p.price <= Number(maxPrice));
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(p =>
      p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    );
  }
  if (sort === 'price-asc') filtered.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') filtered.sort((a, b) => b.price - a.price);
  if (sort === 'rating') filtered.sort((a, b) => b.rating - a.rating);

  res.json({ success: true, products: filtered, total: filtered.length });
});

app.get('/api/products/:slug', (req, res) => {
  const product = products.find(p => p.slug === req.params.slug);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, product });
});

app.get('/api/categories', (req, res) => {
  const categories = ['All', ...new Set(products.map(p => p.category))];
  res.json({ success: true, categories });
});

app.post('/api/products', (req, res) => {
  const newProduct = {
    id: products.length ? Math.max(...products.map(p => p.id)) + 1 : 1,
    name: req.body.name,
    slug: req.body.slug,
    category: req.body.category,
    description: req.body.description,
    image: req.body.image,
    price: Number(req.body.price) || 0,
    originalPrice: Number(req.body.originalPrice) || 0,
    weight: req.body.weight,
    rating: Number(req.body.rating) || 0,
    reviews: Number(req.body.reviews) || 0,
    inStock: req.body.inStock === false ? false : true,
    discount: Number(req.body.discount) || 0,
    badge: req.body.badge || null,
  };
  products.push(newProduct);
  res.status(201).json({ success: true, product: newProduct });
});

app.put('/api/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const product = products.find(p => p.id === id);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  Object.assign(product, {
    name: req.body.name,
    slug: req.body.slug,
    category: req.body.category,
    description: req.body.description,
    image: req.body.image,
    price: Number(req.body.price) || product.price,
    originalPrice: Number(req.body.originalPrice) || product.originalPrice,
    weight: req.body.weight,
    rating: Number(req.body.rating) || product.rating,
    reviews: Number(req.body.reviews) || product.reviews,
    inStock: req.body.inStock === false ? false : true,
    discount: Number(req.body.discount) || product.discount,
    badge: req.body.badge || product.badge,
  });
  res.json({ success: true, product });
});

app.delete('/api/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = products.findIndex(p => p.id === id);
  if (index === -1) return res.status(404).json({ success: false, message: 'Product not found' });
  products.splice(index, 1);
  res.json({ success: true, message: 'Product deleted' });
});

// ─── Cart API ────────────────────────────────────────────────────────────────

app.get('/api/cart', (req, res) => {
  res.json({ success: true, cart, total: cart.reduce((sum, i) => sum + i.price * i.quantity, 0) });
});

app.post('/api/cart', (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const product = products.find(p => p.id === productId);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

  const existing = cart.find(i => i.productId === productId);
  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({ id: Date.now(), productId, name: product.name, price: product.price, image: product.image, quantity });
  }
  res.json({ success: true, cart });
});

app.put('/api/cart/:id', (req, res) => {
  const { quantity } = req.body;
  const item = cart.find(i => i.id === Number(req.params.id));
  if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
  if (quantity <= 0) {
    cart = cart.filter(i => i.id !== Number(req.params.id));
  } else {
    item.quantity = quantity;
  }
  res.json({ success: true, cart });
});

app.delete('/api/cart/:id', (req, res) => {
  cart = cart.filter(i => i.id !== Number(req.params.id));
  res.json({ success: true, cart });
});

// ─── Auth API ────────────────────────────────────────────────────────────────

const signupHandler = [
  body('name').notEmpty().trim(),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const { name, email, password } = req.body;
    if (users.find(u => u.email === email)) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }
    const user = { id: Date.now(), name, email, password, createdAt: new Date() };
    users.push(user);
    const { password: _, ...safeUser } = user;
    res.status(201).json({ success: true, user: safeUser, message: 'Account created successfully!' });
  }
];

app.post('/api/signup', signupHandler);
app.post('/api/users/signup', signupHandler);

const signinHandler = (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' });
  const { password: _, ...safeUser } = user;
  res.json({ success: true, user: safeUser });
};

app.post('/api/signin', signinHandler);
app.post('/api/users/signin', signinHandler);

// ─── Orders API ──────────────────────────────────────────────────────────────

app.post('/api/orders', (req, res) => {
  if (!cart.length) return res.status(400).json({ success: false, message: 'Cart is empty' });
  const order = {
    id: `ORD-${Date.now()}`,
    items: [...cart],
    total: cart.reduce((s, i) => s + i.price * i.quantity, 0),
    status: 'Confirmed',
    createdAt: new Date(),
  };
  orders.push(order);
  cart = [];
  res.status(201).json({ success: true, order });
});

// ─── Health check ─────────────────────────────────────────────────────────────

app.get('/api/health', (req, res) => res.json({ status: 'ok', uptime: process.uptime() }));

app.listen(PORT, () => console.log(`🌿 Nature & Purity API running on http://localhost:${PORT}`));
