
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../utils/api';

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
    const statusParam = queryParams.get('status');

    if (paymentID && orderId) {
      setPaymentInfo({
        paymentID,
        orderId,
        amount: amount || '0'
      });
    }

    if (statusParam === 'success') {
      setStatus('success');
    } else if (
      statusParam === 'cancel' ||
      statusParam === 'failed'
    ) {
      setStatus('failed');
    }
  }, [location.search]);

  useEffect(() => {
    if (status !== 'success') return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          navigate('/orders');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [status, navigate]);

  const handleConfirmPayment = () => {
    if (!paymentInfo) return;

    setLoading(true);

    const baseURL = api.defaults.baseURL.replace(/\/+$/, '');

    const callbackURL =
      `${baseURL}/mock-payment/callback` +
      `?paymentID=${encodeURIComponent(paymentInfo.paymentID)}` +
      '&status=success';

    window.location.href = callbackURL;
  };

  const handleCancelPayment = () => {
    navigate('/cart');
  };

  const handleRetry = () => {
    navigate('/checkout');
  };

  // SUCCESS PAGE
  if (status === 'success') {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center">

          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg
              className="w-10 h-10 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          <h2 className="text-2xl font-bold text-gray-800">
            Payment Successful!
          </h2>

          <p className="text-gray-500 mt-2">
            Your transaction has been completed.
          </p>

          <div className="mt-4 bg-gray-50 rounded-xl p-4 text-left">

            <div className="flex justify-between py-1">
              <span className="text-gray-500">Payment ID</span>
              <span className="font-mono text-sm">
                {paymentInfo?.paymentID || 'N/A'}
              </span>
            </div>

            <div className="flex justify-between py-1">
              <span className="text-gray-500">Order ID</span>
              <span className="font-mono text-sm">
                {paymentInfo?.orderId?.slice(-8) || 'N/A'}
              </span>
            </div>

            <div className="flex justify-between py-1">
              <span className="text-gray-500">Amount</span>
              <span className="font-bold text-orange-500">
                ৳{paymentInfo?.amount || 0}
              </span>
            </div>

            <div className="flex justify-between py-1">
              <span className="text-gray-500">Status</span>
              <span className="text-green-600 font-semibold">
                Completed
              </span>
            </div>

          </div>

          <p className="text-gray-400 text-sm mt-4">
            Redirecting to orders in {countdown}s...
          </p>

          <button
            onClick={() => navigate('/orders')}
            className="mt-4 w-full bg-orange-500 text-white py-3 rounded-xl hover:bg-orange-600 font-semibold"
          >
            View Orders
          </button>

        </div>
      </div>
    );
  }

  // FAILED PAGE
  if (status === 'failed') {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center">

          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg
              className="w-10 h-10 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </div>

          <h2 className="text-2xl font-bold text-gray-800">
            Payment Failed
          </h2>

          <p className="text-gray-500 mt-2">
            Your transaction could not be completed.
          </p>

          <div className="mt-6 flex gap-3">
            <button
              onClick={handleRetry}
              className="flex-1 bg-orange-500 text-white py-3 rounded-xl hover:bg-orange-600 font-semibold"
            >
              Try Again
            </button>

            <button
              onClick={handleCancelPayment}
              className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl hover:bg-gray-300 font-semibold"
            >
              Back to Cart
            </button>
          </div>

        </div>
      </div>
    );
  }

  // LOADING PAGE
  if (!paymentInfo) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-gray-500">
          Loading payment information...
        </p>
      </div>
    );
  }

  // PAYMENT PAGE
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">

      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">

        <div className="bg-gradient-to-r from-pink-600 to-pink-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl">💳</span>
              <span className="text-white font-bold text-lg">
                bKash
              </span>
            </div>

            <span className="text-white/80 text-sm">
              Demo Payment
            </span>
          </div>
        </div>

        <div className="p-6">

          <div className="text-center py-4 border-b border-gray-100">
            <p className="text-gray-500 text-sm">
              Amount to Pay
            </p>

            <p className="text-3xl font-bold text-gray-800">
              ৳{paymentInfo.amount}
            </p>
          </div>

          <div className="py-4 space-y-3">

            <div className="flex justify-between items-center">
              <span className="text-gray-500 text-sm">
                Payment ID
              </span>
              <span className="font-mono text-sm">
                {paymentInfo.paymentID}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-500 text-sm">
                Order ID
              </span>
              <span className="font-mono text-sm">
                #{paymentInfo.orderId.slice(-8)}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-500 text-sm">
                Status
              </span>
              <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm">
                Pending
              </span>
            </div>

          </div>

          <div className="bg-pink-50 rounded-xl p-4 mb-6">
            <p className="text-pink-700 text-sm font-medium">
              📌 Payment Details
            </p>
            <p className="text-pink-600 text-xs mt-1">
              Merchant: FoodieHub
            </p>
            <p className="text-pink-600 text-xs">
              Reference: Order #{paymentInfo.orderId.slice(-8)}
            </p>
            <p className="text-pink-600 text-xs mt-2">
              This is a simulated payment for project demonstration.
            </p>
          </div>

          <div className="flex gap-3">

            <button
              onClick={handleConfirmPayment}
              disabled={loading}
              className="flex-1 bg-orange-500 text-white py-3 rounded-xl hover:bg-orange-600 disabled:bg-gray-400 font-semibold"
            >
              {loading ? 'Processing...' : 'Confirm Payment'}
            </button>

            <button
              onClick={handleCancelPayment}
              disabled={loading}
              className="px-6 py-3 border border-red-500 text-red-500 rounded-xl hover:bg-red-50 font-semibold"
            >
              Cancel
            </button>

          </div>

          <p className="text-xs text-gray-400 text-center mt-4">
            FoodieHub Demo Payment
          </p>

        </div>
      </div>
    </div>
  );
};

export default MockBkashPayment;
