const router = require('express').Router();
const {
  createMockPayment,
  executeMockPayment,
  queryMockPayment,
  getAllTransactions
} = require('../controllers/mockPaymentController');
const auth = require('../middleware/auth');

// Create Mock Payment - Auth Required
router.post('/create', auth, createMockPayment);

// Execute Mock Payment (Callback) - No Auth Needed
router.get('/callback', executeMockPayment);

// Query Payment Status - Auth Required
router.get('/status/:paymentID', auth, queryMockPayment);

// Get All Transactions (Admin) - Auth Required
router.get('/transactions', auth, getAllTransactions);

module.exports = router;