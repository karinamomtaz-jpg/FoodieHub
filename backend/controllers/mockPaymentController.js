const mockBkashService = require('../services/mockBkashService');
const Order = require('../models/Order');

// Create Mock Payment
exports.createMockPayment = async (req, res) => {
  try {
    console.log('Creating mock payment:', req.body);
    const { orderId, amount, bkashNumber } = req.body;
    const userId = req.user._id;

    const order = await Order.findById(orderId);
    if (!order) {
      console.log('Order not found:', orderId);
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.user.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const result = await mockBkashService.createPayment(
      amount || order.totalAmount,
      orderId,
      { phone: bkashNumber || '01711111111' }
    );

    //  Save payment ID to order with amount
    order.bkashPaymentID = result.paymentID;
    order.paymentStatus = 'pending';
    order.paymentDetails = {
      ...order.paymentDetails,
      bkashNumber: bkashNumber,
      paymentID: result.paymentID,
      amount: amount || order.totalAmount
    };
    await order.save();

    console.log('Payment created and saved:', result.paymentID, 'Amount:', result.amount);
    res.json({
      success: true,
      paymentID: result.paymentID,
      bkashURL: result.bkashURL,
      amount: result.amount
    });
  } catch (error) {
    console.error('Mock Payment Error:', error);
    res.status(500).json({ message: 'Failed to create payment', error: error.message });
  }
};

//  Execute Mock Payment (Callback) - FIXED
exports.executeMockPayment = async (req, res) => {
  try {
    console.log(' Executing mock payment:', req.query);
    const { paymentID, status } = req.query;

    if (status === 'cancel' || status === 'failed') {
      return res.redirect(`http://localhost:5173/mock-bkash-payment?status=failed`);
    }

    if (!paymentID) {
      return res.redirect(`http://localhost:5173/mock-bkash-payment?status=failed`);
    }

    //  Find order by bkashPaymentID
    const order = await Order.findOne({ bkashPaymentID: paymentID });
    console.log(' Order found:', order ? order._id : 'NOT FOUND');

    if (!order) {
      console.log(' Order not found for payment ID:', paymentID);
      return res.redirect(`http://localhost:5173/mock-bkash-payment?status=failed`);
    }

    // Execute payment
    const result = await mockBkashService.executePayment(paymentID);
    console.log('Payment executed:', result);

    //  Update order - COMPLETED + CONFIRMED
    order.paymentStatus = 'completed';
    order.orderStatus = 'confirmed';
    order.paymentDetails = {
      ...order.paymentDetails,
      transactionID: result.transactionID,
      amount: result.amount,
      merchantInvoiceNumber: result.merchantInvoiceNumber
    };
    await order.save();

    console.log(' Order CONFIRMED:', order._id);
    res.redirect(`http://localhost:5173/mock-bkash-payment?status=success`);
  } catch (error) {
    console.error(' Execute Payment Error:', error);
    res.redirect(`http://localhost:5173/mock-bkash-payment?status=failed`);
  }
};

// Query Payment Status
exports.queryMockPayment = async (req, res) => {
  try {
    const { paymentID } = req.params;
    const result = await mockBkashService.queryPayment(paymentID);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Failed to query payment', error: error.message });
  }
};

// Get All Transactions (Admin)
exports.getAllTransactions = async (req, res) => {
  try {
    const transactions = await mockBkashService.getAllTransactions();
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: 'Failed to get transactions', error: error.message });
  }
};