const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  items: [{
    foodItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FoodItem',
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      default: 1,
      min: 1
    }
  }],
  totalPrice: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

cartSchema.pre('save', async function(next) {
  if (this.isModified('items')) {
    const FoodItem = mongoose.model('FoodItem');
    const foodItems = await FoodItem.find({
      '_id': { $in: this.items.map(item => item.foodItem) }
    });
    
    this.totalPrice = this.items.reduce((total, item) => {
      const food = foodItems.find(f => f._id.toString() === item.foodItem.toString());
      return total + (food ? food.price * item.quantity : 0);
    }, 0);
  }
  next();
});

module.exports = mongoose.model('Cart', cartSchema);
