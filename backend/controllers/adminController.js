const FoodItem = require('../models/FoodItem');
const Order = require('../models/Order');
const User = require('../models/User');

exports.getDashboardStats = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const totalUsers = await User.countDocuments();
    const totalFoodItems = await FoodItem.countDocuments();
    
    const revenue = await Order.aggregate([
      { $match: { paymentStatus: 'completed' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);

    res.json({
      totalOrders,
      totalUsers,
      totalFoodItems,
      revenue: revenue[0]?.total || 0
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.addFoodItem = async (req, res) => {
  try {
    console.log('📝 Adding food item:', req.body);
    
    const { name, description, price, category, image, ingredients, rating } = req.body;
    
    // Validation
    if (!name || !description || !price || !category) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const foodData = {
      name,
      description,
      price: parseFloat(price),
      category,
      image: image || 'https://via.placeholder.com/300',
      ingredients: ingredients ? ingredients.split(',').map(i => i.trim()) : [],
      rating: rating || 0,
      isAvailable: true
    };

    const foodItem = new FoodItem(foodData);
    await foodItem.save();
    
    console.log('✅ Food item added:', foodItem.name);
    res.status(201).json({ 
      message: 'Food item added successfully', 
      foodItem 
    });
  } catch (error) {
    console.error('❌ Add Food Error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message 
    });
  }
};

exports.updateFoodItem = async (req, res) => {
  try {
    const foodItem = await FoodItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!foodItem) return res.status(404).json({ message: 'Food item not found' });
    res.json({ message: 'Food item updated successfully', foodItem });
  } catch (error) {
    console.error('Update Error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteFoodItem = async (req, res) => {
  try {
    const foodItem = await FoodItem.findByIdAndDelete(req.params.id);
    if (!foodItem) return res.status(404).json({ message: 'Food item not found' });
    res.json({ message: 'Food item deleted successfully' });
  } catch (error) {
    console.error('Delete Error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate('user', 'name email').populate('items.foodItem');
    res.json(orders);
  } catch (error) {
    console.error('Orders Error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { orderStatus: status }, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ message: 'Order status updated', order });
  } catch (error) {
    console.error('Update Order Error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};