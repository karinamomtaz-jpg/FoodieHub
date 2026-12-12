const mongoose = require('mongoose');

const foodItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  category: { 
    type: String, 
    required: true,
    enum: [
      'Breakfast',
      'Lunch',
      'Dinner',
      'Italian',
      'Mexican',
      'Chinese',
      'Japanese',
      'Indian',
      'Seafood',
      'Soups',
      'Desserts',
      'Drinks',
      'Appetizers',
      'Sides',
      'Spicy Specials',
      'Kids Menu',
      'Healthy Choices',
      'Best Sellers',
      "Chef's Special",
      'Combo Meals'
    ]
  },
  image: { type: String, default: 'https://via.placeholder.com/300' },
  ingredients: [String],
  isAvailable: { type: Boolean, default: true },
  rating: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('FoodItem', foodItemSchema);