require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth');
const webhookRoutes = require('./routes/webhook');
const apiRoutes = require('./routes/api');
const User = require('./models/User');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Database connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/webhook', webhookRoutes);
app.use('/api', apiRoutes);
app.use('/api/mt5', require('./routes/test-mt5'));

// Frontend Routes
app.get('/', async (req, res) => {
  res.render('layout', {
    title: 'Home',
    user: null,
    body: await renderView('index', { user: null })
  });
});

app.get('/login', async (req, res) => {
  res.render('layout', {
    title: 'Login',
    user: null,
    body: await renderView('login', { user: null })
  });
});

app.get('/signup', async (req, res) => {
  res.render('layout', {
    title: 'Sign Up',
    user: null,
    body: await renderView('signup', { user: null })
  });
});

app.get('/dashboard', async (req, res) => {
  res.render('layout', {
    title: 'Dashboard',
    user: { email: 'user@example.com' }, // Placeholder for client-side auth
    body: await renderView('dashboard', { user: { email: 'user@example.com' } })
  });
});

// Helper function to render views
async function renderView(view, data) {
  return new Promise((resolve, reject) => {
    app.render(view, data, (err, html) => {
      if (err) reject(err);
      else resolve(html);
    });
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const PORT = process.env.PORT || 3000;

if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Dashboard: http://localhost:${PORT}`);
  });
}

module.exports = app;