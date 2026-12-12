const router = require('express').Router();
const {
  createOrder,
  getUserOrders,
  trackOrder,
  updateOrderStatus
} = require('../controllers/orderController');
const auth = require('../middleware/auth');

router.post('/', auth, createOrder);
router.get('/', auth, getUserOrders);
router.get('/track/:id', auth, trackOrder);
router.put('/:id/status', auth, updateOrderStatus);

module.exports = router;