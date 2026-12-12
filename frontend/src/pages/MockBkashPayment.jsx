import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const MockBkashPayment = () => {
  const [loading, setLoading] = useState(false);
  const [paymentInfo, setPaymentInfo] = useState(null);
  const [status, setStatus] = useState('pending');
  const [countdown, setCountdown] = useState(5);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const paymentID = queryParams.get('paymentID');
    const orderId = queryParams.get('orderId');
    const amount = queryParams.get('amount');

    console.log('📝 Payment Page - Amount from URL:', amount);

    if (paymentID && orderId) {
      setPaymentInfo({ 
        paymentID, 
        orderId, 
        amount: amount || 0 
      });
    }

    const statusParam = queryParams.get('status');
    if (statusParam === 'success') {
      setStatus('success');
      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            navigate('/orders');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    } else if (statusParam === 'cancel' || statusParam === 'failed') {
      setStatus('failed');
    }
  }, [location, navigate]);

  const handleConfirmPayment = async () => {
    if (!paymentInfo) return;
    setLoading(true);
    try {
      window.location.href = `http://localhost:5000/api/mock-payment/callback?paymentID=${paymentInfo.paymentID}&status=success`;
    } catch (error) {
      console.error('Payment Error:', error);
      window.location.href = `/mock-bkash-payment?status=failed`;
    }
  };

  const handleCancelPayment = () => {
    navigate('/cart');
  };

  const handleRetry = () => {
    setStatus('pending');
    navigate('/checkout');
  };

  // Success Page
  if (status === 'success') {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Payment Successful!</h2>
          <p className="text-gray-500 mt-2">Your transaction has been completed.</p>
          <div className="mt-4 bg-gray-50 rounded-xl p-4 text-left">
            <div className="flex justify-between py-1">
              <span className="text-gray-500">Transaction ID</span>
              <span className="font-mono text-sm">BKA-{Date.now().toString().slice(-8)}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-gray-500">Amount</span>
              <span className="font-bold text-orange-500">৳{paymentInfo?.amount || 0}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-gray-500">Status</span>
              <span className="text-green-600 font-semibold">Completed</span>
            </div>
          </div>
          <p className="text-gray-400 text-sm mt-4">Redirecting to orders in {countdown}s...</p>
        </div>
      </div>
    );
  }

  // Failed Page
  if (status === 'failed') {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Payment Failed</h2>
          <p className="text-gray-500 mt-2">Your transaction could not be completed.</p>
          <div className="mt-6 flex gap-3">
            <button onClick={handleRetry} className="flex-1 bg-orange-500 text-white py-3 rounded-xl hover:bg-orange-600 transition font-semibold">
              Try Again
            </button>
            <button onClick={() => navigate('/cart')} className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl hover:bg-gray-300 transition font-semibold">
              Back to Cart
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!paymentInfo) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-gray-500">Loading payment information...</p>
      </div>
    );
  }

  // Payment Page
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl">💳</span>
              <span className="text-white font-bold text-lg">bKash</span>
            </div>
            <span className="text-white/80 text-sm">Secure Payment</span>
          </div>
        </div>

        <div className="p-6">
          <div className="text-center py-4 border-b border-gray-100">
            <p className="text-gray-500 text-sm">Amount to Pay</p>
            <p className="text-3xl font-bold text-gray-800">৳{paymentInfo.amount || 0}</p>
          </div>

          <div className="py-4 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-500 text-sm">Payment ID</span>
              <span className="font-mono text-sm bg-gray-50 px-3 py-1 rounded">{paymentInfo.paymentID}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500 text-sm">Order ID</span>
              <span className="font-mono text-sm bg-gray-50 px-3 py-1 rounded">#{paymentInfo.orderId.slice(-8)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500 text-sm">Status</span>
              <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-medium">Pending</span>
            </div>
          </div>

          <div className="bg-blue-50 rounded-xl p-4 mb-6">
            <p className="text-blue-700 text-sm font-medium">📌 Payment Details</p>
            <p className="text-blue-600 text-xs mt-1">Merchant: FoodieHub</p>
            <p className="text-blue-600 text-xs">Reference: Order #{paymentInfo.orderId.slice(-8)}</p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleConfirmPayment}
              disabled={loading}
              className="flex-1 bg-orange-500 text-white py-3 rounded-xl hover:bg-orange-600 disabled:bg-gray-400 transition font-semibold shadow-md"
            >
              {loading ? 'Processing...' : 'Confirm Payment'}
            </button>
            <button
              onClick={handleCancelPayment}
              className="px-6 py-3 border border-red-500 text-red-500 rounded-xl hover:bg-red-50 transition font-semibold"
            >
              Cancel
            </button>
          </div>

          <p className="text-xs text-gray-400 text-center mt-4">🔒 Secured by bKash</p>
        </div>
      </div>
    </div>
  );
};

export default MockBkashPayment;