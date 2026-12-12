// Mock bKash Service - Demo/Presentation Purpose Only
class MockBkashService {
  constructor() {
    this.transactions = new Map();
    this.paymentIDCounter = 1000;
  }

  // ✅ Generate Mock Payment with Amount
  async createPayment(amount, orderId, customerInfo) {
    const paymentID = `MOCK-PAY-${++this.paymentIDCounter}`;
    const bkashURL = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/mock-bkash-payment?paymentID=${paymentID}&orderId=${orderId}&amount=${amount}`;

    this.transactions.set(paymentID, {
      paymentID,
      orderId,
      amount: amount,
      customerInfo,
      status: 'PENDING',
      createdAt: new Date()
    });

    return {
      success: true,
      paymentID,
      bkashURL,
      amount: amount,
      createTime: new Date().toISOString()
    };
  }

  // ✅ Execute Mock Payment
  async executePayment(paymentID) {
    const transaction = this.transactions.get(paymentID);
    if (!transaction) {
      throw new Error('Payment not found');
    }

    transaction.status = 'COMPLETED';
    transaction.completedAt = new Date();

    return {
      success: true,
      transactionID: `MOCK-TRX-${Date.now()}`,
      amount: transaction.amount,
      merchantInvoiceNumber: `INV-${transaction.orderId.slice(-8)}`
    };
  }

  // ✅ Query Payment Status
  async queryPayment(paymentID) {
    const transaction = this.transactions.get(paymentID);
    if (!transaction) {
      return { success: false, status: 'NOT_FOUND' };
    }

    return {
      success: true,
      status: transaction.status,
      amount: transaction.amount,
      transactionID: transaction.transactionID || 'MOCK-TRX-0000',
      createdAt: transaction.createdAt
    };
  }

  // ✅ Get All Transactions (Admin)
  async getAllTransactions() {
    const all = [];
    for (const [key, value] of this.transactions) {
      all.push({ paymentID: key, ...value });
    }
    return all;
  }
}

module.exports = new MockBkashService();