
// Mock bKash Service - Demo/Presentation Purpose Only

class MockBkashService {
  constructor() {
    this.transactions = new Map();
    this.paymentIDCounter = 1000;
  }

  // Generate Mock Payment
  async createPayment(amount, orderId, customerInfo) {
    const paymentID = `MOCK-PAY-${++this.paymentIDCounter}`;

    const frontendURL = (
      process.env.FRONTEND_URL ||
      'https://karinamomtaz-jpg.github.io/FoodieHub'
    ).replace(/\/+$/, '');

    const bkashURL =
      `${frontendURL}/#/mock-bkash-payment` +
      `?paymentID=${encodeURIComponent(paymentID)}` +
      `&orderId=${encodeURIComponent(orderId)}` +
      `&amount=${encodeURIComponent(amount)}`;

    this.transactions.set(paymentID, {
      paymentID,
      orderId,
      amount,
      customerInfo,
      status: 'PENDING',
      createdAt: new Date()
    });

    return {
      success: true,
      paymentID,
      bkashURL,
      amount,
      createTime: new Date().toISOString()
    };
  }

  // Execute Mock Payment
  async executePayment(paymentID) {
    const transaction = this.transactions.get(paymentID);

    if (!transaction) {
      throw new Error('Payment not found');
    }

    if (transaction.status === 'COMPLETED') {
      return {
        success: true,
        transactionID: transaction.transactionID,
        amount: transaction.amount,
        merchantInvoiceNumber:
          `INV-${transaction.orderId.slice(-8)}`
      };
    }

    transaction.status = 'COMPLETED';
    transaction.completedAt = new Date();
    transaction.transactionID = `MOCK-TRX-${Date.now()}`;

    return {
      success: true,
      transactionID: transaction.transactionID,
      amount: transaction.amount,
      merchantInvoiceNumber:
        `INV-${transaction.orderId.slice(-8)}`
    };
  }

  // Query Payment Status
  async queryPayment(paymentID) {
    const transaction = this.transactions.get(paymentID);

    if (!transaction) {
      return {
        success: false,
        status: 'NOT_FOUND'
      };
    }

    return {
      success: true,
      status: transaction.status,
      amount: transaction.amount,
      transactionID: transaction.transactionID || 'MOCK-TRX-0000',
      createdAt: transaction.createdAt
    };
  }

  // Get All Transactions
  async getAllTransactions() {
    return Array.from(this.transactions.values());
  }
}

module.exports = new MockBkashService();
