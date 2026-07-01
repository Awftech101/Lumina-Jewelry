const path = require('path');
const fs = require('fs');
const os = require('os');
const express = require('express');

const app = express();
const isVercel = Boolean(process.env.VERCEL);
const PORT = process.env.PORT || 3000;
const dataDir = isVercel ? path.join(os.tmpdir(), 'lumina-data') : path.join(__dirname, 'data');
const messagesFile = path.join(dataDir, 'messages.json');
const ordersFile = path.join(dataDir, 'orders.json');
const productsFile = path.join(dataDir, 'products.json');

const defaultProducts = {
  'halo-circuit': { id: 'halo-circuit', name: 'Halo Circuit', price: 420, stock: 12 },
  'nebula-lattice': { id: 'nebula-lattice', name: 'Nebula Lattice', price: 560, stock: 8 },
  'aurora-threads': { id: 'aurora-threads', name: 'Aurora Threads', price: 380, stock: 16 },
};

function ensureDataStore() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir);
  }

  if (!fs.existsSync(messagesFile)) {
    fs.writeFileSync(messagesFile, JSON.stringify([], null, 2), 'utf8');
  }

  if (!fs.existsSync(ordersFile)) {
    fs.writeFileSync(ordersFile, JSON.stringify([], null, 2), 'utf8');
  }

  if (!fs.existsSync(productsFile)) {
    fs.writeFileSync(productsFile, JSON.stringify(defaultProducts, null, 2), 'utf8');
  }
}

function readStore(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) || [];
  } catch (error) {
    return [];
  }
}

function writeStore(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function readProducts() {
  try {
    return JSON.parse(fs.readFileSync(productsFile, 'utf8')) || {};
  } catch (error) {
    return { ...defaultProducts };
  }
}

function writeProducts(data) {
  fs.writeFileSync(productsFile, JSON.stringify(data, null, 2), 'utf8');
}

ensureDataStore();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }

  const newMessage = {
    id: Date.now(),
    name: String(name).trim(),
    email: String(email).trim(),
    message: String(message).trim(),
    receivedAt: new Date().toISOString(),
    status: 'new',
  };

  const currentMessages = readStore(messagesFile);
  currentMessages.push(newMessage);
  writeStore(messagesFile, currentMessages);

  res.json({ status: 'ok', message: 'Thanks for reaching out — we’ll be in touch soon.' });
});

app.post('/api/order', (req, res) => {
  const { name, email, product, quantity, notes } = req.body;

  if (!name || !email || !product) {
    return res.status(400).json({ error: 'Name, email, and product selection are required.' });
  }

  const quantityNumber = Number(quantity) || 1;
  const products = readProducts();
  const productInfo = products[String(product).trim()];

  if (!productInfo) {
    return res.status(400).json({ error: 'Selected product is not available.' });
  }

  const totalAmount = productInfo.price * quantityNumber;

  const newOrder = {
    id: Date.now(),
    name: String(name).trim(),
    email: String(email).trim(),
    product: String(product).trim(),
    quantity: quantityNumber,
    notes: String(notes || '').trim(),
    totalAmount,
    orderedAt: new Date().toISOString(),
    status: 'pending',
  };

  const currentOrders = readStore(ordersFile);
  currentOrders.push(newOrder);
  writeStore(ordersFile, currentOrders);

  res.json({ status: 'ok', message: 'Order request received. We’ll confirm details shortly.' });
});

app.post('/api/checkout', (req, res) => {
  const { name, email, cardNumber, cardExpiry, cardCvc, cart } = req.body;

  if (!name || !email || !cardNumber || !cardExpiry || !cardCvc || !Array.isArray(cart) || cart.length === 0) {
    return res.status(400).json({ error: 'All checkout fields and cart items are required.' });
  }

  const products = readProducts();
  let totalAmount = 0;
  const updatedProducts = { ...products };

  for (const item of cart) {
    const product = updatedProducts[item.productId];
    if (!product) {
      return res.status(400).json({ error: `Product ${item.productId} is not available.` });
    }
    const quantity = Number(item.quantity) || 1;
    if (quantity > product.stock) {
      return res.status(400).json({ error: `Insufficient stock for ${product.name}.` });
    }
    totalAmount += product.price * quantity;
    updatedProducts[item.productId].stock = product.stock - quantity;
  }

  writeProducts(updatedProducts);

  const newOrder = {
    id: Date.now(),
    name: String(name).trim(),
    email: String(email).trim(),
    cart,
    totalAmount,
    payment: {
      cardLast4: String(cardNumber).slice(-4),
      expiry: String(cardExpiry).trim(),
    },
    orderedAt: new Date().toISOString(),
    status: 'paid',
  };

  const currentOrders = readStore(ordersFile);
  currentOrders.push(newOrder);
  writeStore(ordersFile, currentOrders);

  res.json({ status: 'ok', message: 'Checkout complete. Your purchase has been processed.' });
});

app.get('/api/messages', (req, res) => {
  const messages = readStore(messagesFile);
  res.json({ messages });
});

app.get('/api/products', (req, res) => {
  const products = Object.values(readProducts());
  res.json({ products });
});

app.post('/api/products', (req, res) => {
  const { id, name, stock, price } = req.body;
  const productId = String(id || '').trim();

  if (!productId || stock === undefined) {
    return res.status(400).json({ error: 'Product id and stock are required.' });
  }

  const products = readProducts();
  const existing = products[productId] || {};
  const updatedStock = Number(stock);

  if (Number.isNaN(updatedStock) || updatedStock < 0) {
    return res.status(400).json({ error: 'Stock must be a non-negative number.' });
  }

  products[productId] = {
    id: productId,
    name: String(name || existing.name || productId).trim(),
    price: Number(price ?? existing.price ?? 0),
    stock: updatedStock,
  };

  writeProducts(products);
  res.json({ status: 'ok', product: products[productId] });
});

app.post('/api/messages/:id/status', (req, res) => {
  const messageId = Number(req.params.id);
  const { status } = req.body;

  if (!['new', 'read', 'archived'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status value.' });
  }

  const messages = readStore(messagesFile);
  const message = messages.find((item) => item.id === messageId);
  if (!message) {
    return res.status(404).json({ error: 'Message not found.' });
  }

  message.status = status;
  writeStore(messagesFile, messages);
  res.json({ status: 'ok', message: 'Message status updated.' });
});

app.get('/api/orders', (req, res) => {
  const orders = readStore(ordersFile);
  res.json({ orders });
});

app.post('/api/orders/:id/status', (req, res) => {
  const orderId = Number(req.params.id);
  const { status } = req.body;

  if (!['pending', 'seen', 'paid', 'sent', 'shipped', 'completed', 'cancelled', 'archived'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status value.' });
  }

  const orders = readStore(ordersFile);
  const order = orders.find((item) => item.id === orderId);
  if (!order) {
    return res.status(404).json({ error: 'Order not found.' });
  }

  order.status = status;
  writeStore(ordersFile, orders);
  res.json({ status: 'ok', message: 'Order status updated.' });
});

app.get('/api/info', (req, res) => {
  res.json({ brand: 'Lumina Jewelry', version: '1.0.0', status: 'online' });
});

app.listen(PORT, () => {
  console.log(`Lumina backend running at http://localhost:${PORT}`);
});
