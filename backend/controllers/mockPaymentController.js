
const mockBkashService = require('../services/mockBkashService');
const Order = require('../models/Order');

const FRONTEND_URL = (
  process.env.FRONTEND_URL ||
  'https://karinamomtaz-jpg.github.io/FoodieHub'
).replace(/\/+$/, '');

const redirectToPayment = (res, params = {}) => {
  const query = new URLSearchParams(params).toString();

  return res.redirect(
    `${FRONTEND_URL}/#/mock-bkash-payment?${query}`
  );
};

// Create Mock Payment
exports.createMockPayment = async (req, res) => {
  try {
    console.log('Creating mock payment:', req.body);

    const { orderId, amount, bkashNumber } = req.body;
    const userId = req.user._id;

    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: 'Order ID is required'
      });
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (order.user.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    if (order.paymentStatus === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Order is already paid'
      });
    }

    const paymentAmount = order.totalAmount;

    const result = await mockBkashService.createPayment(
      paymentAmount,
      orderId,
      { phone: bkashNumber || '' }
    );

    order.bkashPaymentID = result.paymentID;
    order.paymentStatus = 'pending';

    order.paymentDetails = {
      ...order.paymentDetails,
      bkashNumber: bkashNumber || '',
      paymentID: result.paymentID,
      amount: paymentAmount
    };

    await order.save();

    const paymentURL =
      `${FRONTEND_URL}/#/mock-bkash-payment?` +
      new URLSearchParams({
        paymentID: result.paymentID,
        orderId: order._id.toString(),
        amount: String(paymentAmount)
      }).toString();

    console.log('Payment created:', result.paymentID);

    return res.status(200).json({
      success: true,
      paymentID: result.paymentID,
      bkashURL: paymentURL,
      amount: paymentAmount
    });

  } catch (error) {
    console.error('Mock Payment Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to create payment',
      error: error.message
    });
  }
};

// Execute Mock Payment (Callback)
exports.executeMockPayment = async (req, res) => {
  try {
    console.log('Executing mock payment:', req.query);

    const { paymentID, status } = req.query;

    if (!paymentID || status === 'cancel' || status === 'failed') {
      return redirectToPayment(res, {
        status: 'failed'
      });
    }

    const order = await Order.findOne({
      bkashPaymentID: paymentID
    });

    if (!order) {
      console.log('Order not found for payment:', paymentID);

      return redirectToPayment(res, {
        status: 'failed'
      });
    }

    // Prevent duplicate payment execution
    if (order.paymentStatus !== 'completed') {
      const result = await mockBkashService.executePayment(paymentID);

      if (!result || !result.success) {
        return redirectToPayment(res, {
          status: 'failed'
        });
      }

      order.paymentStatus = 'completed';
      order.orderStatus = 'confirmed';

      order.paymentDetails = {
        ...order.paymentDetails,
        transactionID: result.transactionID,
        amount: result.amount,
        merchantInvoiceNumber: result.merchantInvoiceNumber
      };

      await order.save();
    }

    console.log('Order confirmed:', order._id);

    return redirectToPayment(res, {
      status: 'success',
      paymentID,
      orderId: order._id.toString(),
      amount: String(order.totalAmount)
    });

  } catch (error) {
    console.error('Execute Payment Error:', error);

    return redirectToPayment(res, {
      status: 'failed'
    });
  }
};

// Query Payment Status
exports.queryMockPayment = async (req, res) => {
  try {
    const { paymentID } = req.params;

    const result = await mockBkashService.queryPayment(paymentID);

    return res.json(result);

  } catch (error) {
    console.error('Query Payment Error:', error);

    return res.status(500).json({
      message: 'Failed to query payment',
      error: error.message
    });
  }
};

// Get All Transactions (Admin)
exports.getAllTransactions = async (req, res) => {
  try {
    const transactions = await mockBkashService.getAllTransactions();

    return res.json(transactions);

  } catch (error) {
    console.error('Get Transactions Error:', error);

    return res.status(500).json({
      message: 'Failed to get transactions',
      error: error.message
    });
  }
};
