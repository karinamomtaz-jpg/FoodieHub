const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// ERROR HANDLING 
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
});

const app = express();
app.use(cors());
app.use(express.json());

// MONGODB CONNECTION
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/foodiehub';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.log('❌ MongoDB error:', err.message));

// Keep connection alive
mongoose.connection.on('disconnected', () => {
  console.log('❌ MongoDB disconnected! Attempting to reconnect...');
  setTimeout(() => {
    mongoose.connect(MONGODB_URI).catch(err =>
      console.log('❌ MongoDB reconnect error:', err.message)
    );
  }, 5000);
});

mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB error:', err);
});


// MODELS
const User = require('./models/User');
const FoodItem = require('./models/FoodItem');
const Order = require('./models/Order');

const JWT_SECRET = process.env.JWT_SECRET || 'local-development-only-secret';

// AUTH
const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '30d' });
};

// AUTH MIDDLEWARE
const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ message: 'Please authenticate' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Please authenticate' });
  }
};

// REGISTER 
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    console.log('📝 Register:', { name, email });

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields required' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = new User({ name, email, password, phone });
    await user.save();

    const token = generateToken(user._id);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    console.error('Register Error:', error);
    res.status(500).json({ message: error.message });
  }
});

// LOGIN 
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('📝 Login:', email);

    const user = await User.findOne({ email });
    if (!user) {
      console.log('❌ User not found:', email);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    console.log('✅ User found:', user.name);

    const isMatch = await user.comparePassword(password);
    console.log('🔑 Password match:', isMatch);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user._id);

    res.json({
      message: 'Login successful',
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ message: error.message });
  }
});

//  PROFILE 
app.get('/api/auth/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

//  FOOD 
app.get('/api/food', async (req, res) => {
  try {
    const items = await FoodItem.find({ isAvailable: true });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get categories
app.get('/api/food/categories', async (req, res) => {
  try {
    const categories = await FoodItem.distinct('category');
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

//  ADMIN 
const adminAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ message: 'Please authenticate' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user || user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    req.user = user;
    next();

  } catch (error) {
    res.status(401).json({ message: 'Please authenticate' });
  }
};

// Add Food Item (Admin only)
app.post('/api/admin/food', adminAuth, async (req, res) => {
  try {
    console.log('📝 Adding food item:', req.body);
    
    const { name, description, price, category, image, ingredients } = req.body;
    
    if (!name || !description || !price || !category) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    let ingredientsArray = [];
    if (Array.isArray(ingredients)) {
      ingredientsArray = ingredients;
    } else if (typeof ingredients === 'string') {
      ingredientsArray = ingredients.split(',').map(i => i.trim());
    }

    const foodItem = new FoodItem({
      name,
      description,
      price: parseFloat(price),
      category,
      image: image || 'https://via.placeholder.com/300',
      ingredients: ingredientsArray,
      isAvailable: true
    });

    await foodItem.save();
    console.log('✅ Food item added:', foodItem.name);
    res.status(201).json({ message: 'Food item added successfully', foodItem });
  } catch (error) {
    console.error('❌ Add Food Error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all food items (Admin)
app.get('/api/admin/food', adminAuth, async (req, res) => {
  try {
    const items = await FoodItem.find();
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update food item (Admin only)
app.put('/api/admin/food/:id', adminAuth, async (req, res) => {
  try {
    const foodItem = await FoodItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!foodItem) return res.status(404).json({ message: 'Food item not found' });
    res.json({ message: 'Food item updated successfully', foodItem });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete food item (Admin only)
app.delete('/api/admin/food/:id', adminAuth, async (req, res) => {
  try {
    const foodItem = await FoodItem.findByIdAndDelete(req.params.id);
    if (!foodItem) return res.status(404).json({ message: 'Food item not found' });
    res.json({ message: 'Food item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

//  ORDERS (Admin) 

// Get all orders (Admin only)
app.get('/api/admin/orders', adminAuth, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update order status (Admin only)
app.put('/api/admin/orders/:id/status', adminAuth, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus: status },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ message: 'Order status updated', order });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// CART
const cartItems = {};

// Get cart
app.get('/api/cart', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const items = cartItems[userId] || [];
    const total = items.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 1), 0);
    res.json({ items, total });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Add to cart
app.post('/api/cart/add', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const { foodItemId, quantity = 1 } = req.body;
    
    if (!cartItems[userId]) cartItems[userId] = [];
    
    const existingItem = cartItems[userId].find(item => item.foodItemId === foodItemId);
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      const foodItem = await FoodItem.findById(foodItemId);
      if (!foodItem) return res.status(404).json({ message: 'Food item not found' });
      cartItems[userId].push({
        foodItemId,
        name: foodItem.name,
        price: foodItem.price,
        quantity,
        image: foodItem.image
      });
    }
    
    const total = cartItems[userId].reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 1), 0);
    res.json({ 
      message: 'Added to cart', 
      items: cartItems[userId],
      total
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update cart item quantity
app.put('/api/cart/update/:foodItemId', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const { foodItemId } = req.params;
    const { quantity } = req.body;

    if (!cartItems[userId]) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    const item = cartItems[userId].find(item => item.foodItemId === foodItemId);
    if (!item) {
      return res.status(404).json({ message: 'Item not found in cart' });
    }

    if (quantity <= 0) {
      cartItems[userId] = cartItems[userId].filter(item => item.foodItemId !== foodItemId);
    } else {
      item.quantity = quantity;
    }

    const total = cartItems[userId].reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 1), 0);
    res.json({ items: cartItems[userId] || [], total });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Remove from cart
app.delete('/api/cart/remove/:foodItemId', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const { foodItemId } = req.params;

    if (cartItems[userId]) {
      cartItems[userId] = cartItems[userId].filter(item => item.foodItemId !== foodItemId);
    }

    const total = (cartItems[userId] || []).reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 1), 0);
    res.json({ items: cartItems[userId] || [], total });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Clear cart
app.delete('/api/cart/clear', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    cartItems[userId] = [];
    res.json({ message: 'Cart cleared', items: [], total: 0 });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Place Order
app.post('/api/orders', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    
    const userCart = cartItems[userId] || [];
    if (userCart.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    const totalAmount = userCart.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 1), 0);
    
    const { deliveryAddress, paymentMethod, customerInfo, paymentDetails } = req.body;
    
    const order = new Order({
      user: userId,
      items: userCart.map(item => ({
        foodItem: item.foodItemId,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      })),
      totalAmount,
      deliveryAddress: deliveryAddress || { street: '123 Main St', city: 'Dhaka', state: 'Dhaka', zipCode: '1212' },
      customerInfo: customerInfo || {},
      paymentMethod: paymentMethod || 'cash_on_delivery',
      paymentDetails: paymentDetails || {},
      orderStatus: 'pending',
      estimatedDeliveryTime: new Date(Date.now() + 45 * 60000)
    });

    await order.save();
    
    cartItems[userId] = [];
    
    res.status(201).json({ 
      message: 'Order placed successfully', 
      order,
      estimatedDelivery: order.estimatedDeliveryTime
    });
  } catch (error) {
    console.error('Order Error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user orders
app.get('/api/orders', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const orders = await Order.find({ user: userId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Order Tracking Route
app.get('/api/orders/track/:id', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    if (order.user.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    res.json({
      status: order.orderStatus,
      orderDate: order.createdAt,
      estimatedDelivery: order.estimatedDeliveryTime || new Date(Date.now() + 45 * 60000)
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// RATINGS

// Rating Schema
const ratingSchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  foodItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodItem', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  review: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

const Rating = mongoose.model('Rating', ratingSchema);

// Submit Rating
app.post('/api/ratings', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const { orderId, foodItemId, rating, review } = req.body;

    if (!orderId || !foodItemId || !rating) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    if (order.user.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const existingRating = await Rating.findOne({ orderId, userId, foodItemId });
    if (existingRating) {
      return res.status(400).json({ message: 'You already rated this item' });
    }

    const newRating = new Rating({
      orderId,
      userId,
      foodItemId,
      rating,
      review
    });
    await newRating.save();

    const allRatings = await Rating.find({ foodItemId });
    const avgRating = allRatings.reduce((sum, r) => sum + r.rating, 0) / allRatings.length;
    await FoodItem.findByIdAndUpdate(foodItemId, { rating: Math.round(avgRating * 10) / 10 });

    res.status(201).json({ message: 'Rating submitted successfully', rating: newRating });
  } catch (error) {
    console.error('Rating Error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get ratings for a food item
app.get('/api/ratings/:foodItemId', async (req, res) => {
  try {
    const ratings = await Rating.find({ foodItemId: req.params.foodItemId })
      .populate('userId', 'name')
      .sort({ createdAt: -1 });
    res.json(ratings);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// MOCK PAYMENT ROUTES 
const mockPaymentRoutes = require('./routes/mockPaymentRoutes');
app.use('/api/mock-payment', mockPaymentRoutes);

// HOME 
app.get('/', (req, res) => {
  res.json({ 
    message: '🍔 FoodieHub API is running!',
    endpoints: {
      auth: '/api/auth',
      food: '/api/food',
      categories: '/api/food/categories',
      admin: '/api/admin',
      cart: '/api/cart',
      orders: '/api/orders',
      track: '/api/orders/track/:id',
      ratings: '/api/ratings',
      mockPayment: '/api/mock-payment'
    }
  });
});

// SERVER
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

server.timeout = 30000;

// Graceful Shutdown
process.on('SIGINT', async () => {
  console.log('🛑 Shutting down gracefully...');

  try {
    await mongoose.connection.close();
    console.log('✅ MongoDB connection closed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error closing connection:', error);
    process.exit(1);
  }
});