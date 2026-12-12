const router = require('express').Router();
const { 
  getDashboardStats, 
  addFoodItem, 
  updateFoodItem, 
  deleteFoodItem,
  getAllOrders,
  updateOrderStatus
} = require('../controllers/adminController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

router.get('/dashboard', auth, admin, getDashboardStats);
router.post('/food', auth, admin, addFoodItem);
router.put('/food/:id', auth, admin, updateFoodItem);
router.delete('/food/:id', auth, admin, deleteFoodItem);
router.get('/orders', auth, admin, getAllOrders);
router.put('/orders/:id/status', auth, admin, updateOrderStatus);

module.exports = router;