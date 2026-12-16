
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../utils/api';

const MockBkashPayment = () => {
  const [paymentInfo, setPaymentInfo] = useState(null);
  const [status, setStatus] = useState('processing');
  const [countdown, setCountdown] = useState(5);
  const [errorMessage, setErrorMessage] = useState('');

  const navigate = useNavigate();
  const location = useLocation();
  const paymentStarted = useRef(false);

  // Read payment information
  useEffect(() => {
    const params = new URLSearchParams(location.search);

    const paymentID = params.get('paymentID');
    const orderId = params.get('orderId');
    const amount = params.get('amount');
    const paymentStatus = params.get('status');

    if (paymentStatus === 'success') {
      setPaymentInfo({
        paymentID: paymentID || '',
        orderId: orderId || '',
        amount: amount || '0'
      });
      setStatus('success');
      return;
    }

    if (paymentStatus === 'failed' || paymentStatus === 'cancel') {
      setStatus('failed');
      return;
    }

    if (!paymentID || !orderId || !amount) {
      setStatus('failed');
      setErrorMessage('Payment information is missing.');
      return;
    }

    setPaymentInfo({
      paymentID,
      orderId,
      amount
    });

    setStatus('processing');
  }, [location.search]);

  // Automatically complete demo payment through backend
  useEffect(() => {
    if (!paymentInfo?.paymentID || status !== 'processing') return;
    if (paymentStarted.current) return;

    paymentStarted.current = true;

    const baseURL = (api.defaults.baseURL || '').replace(/\/+$/, '');

    if (!baseURL) {
      setStatus('failed');
      setErrorMessage('Backend API URL is not configured.');
      return;
    }

    const callbackURL =
      `${baseURL}/mock-payment/callback` +
      `?paymentID=${encodeURIComponent(paymentInfo.paymentID)}` +
      `&orderId=${encodeURIComponent(paymentInfo.orderId)}` +
      `&amount=${encodeURIComponent(paymentInfo.amount)}` +
      '&status=success';

    window.location.replace(callbackURL);
  }, [paymentInfo, status]);

  // Redirect after success
  useEffect(() => {
    if (status !== 'success') return;

    const timer = setInterval(() => {
      setCountdown((previous) => {
        if (previous <= 1) {
          clearInterval(timer);
          navigate('/orders', { replace: true });
          return 0;
        }

        return previous - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [status, navigate]);

  const handleRetry = () => {
    paymentStarted.current = false;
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
            <div className="flex justify-between py-2 gap-3">
              <span className="text-gray-500">Payment ID</span>
              <span className="font-mono text-sm break-all text-right">
                {paymentInfo?.paymentID || 'N/A'}
              </span>
            </div>

            <div className="flex justify-between py-2 gap-3">
              <span className="text-gray-500">Order ID</span>
              <span className="font-mono text-sm">
                {paymentInfo?.orderId?.slice(-8) || 'N/A'}
              </span>
            </div>

            <div className="flex justify-between py-2">
              <span className="text-gray-500">Amount</span>
              <span className="font-bold text-orange-500">
                ৳{paymentInfo?.amount || '0'}
              </span>
            </div>

            <div className="flex justify-between py-2">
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
            {errorMessage || 'Your transaction could not be completed.'}
          </p>

          <button
            onClick={handleRetry}
            className="mt-6 w-full bg-orange-500 text-white py-3 rounded-xl hover:bg-orange-600 font-semibold"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // PROCESSING PAGE
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8 text-center">

        <div className="text-4xl mb-5">💳</div>

        <h2 className="text-2xl font-bold text-gray-800">
          Processing Payment
        </h2>

        <p className="text-gray-500 mt-3">
          Please wait while your demo payment is being processed.
        </p>

        <div className="mt-6 flex justify-center">
          <div className="w-10 h-10 border-4 border-pink-200 border-t-pink-600 rounded-full animate-spin"></div>
        </div>

        <p className="text-xs text-gray-400 mt-6">
          FoodieHub Demo Payment
        </p>
      </div>
    </div>
  );
};

export default MockBkashPayment;
