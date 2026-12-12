import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const Checkout = () => {
  const { cartItems, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [orderId, setOrderId] = useState(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    zipCode: '',
    paymentMethod: 'cash_on_delivery'
  });
  const [bkashData, setBkashData] = useState({
    bkashNumber: '',
    transactionId: ''
  });

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        firstName: user.name?.split(' ')[0] || '',
        lastName: user.name?.split(' ').slice(1).join(' ') || '',
        email: user.email || '',
        phone: user.phone || ''
      }));
    }
    if (cartItems.length === 0) {
      navigate('/menu');
    }
  }, [user, cartItems, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleBkashChange = (e) => {
    setBkashData({ ...bkashData, [e.target.name]: e.target.value });
  };

  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.phone || !formData.address) {
      alert('Please fill all required fields');
      return;
    }
    setStep(2);
  };

  // ===== Cash on Delivery Payment =====
  const handleCashOnDelivery = async () => {
    setLoading(true);

    try {
      const subtotal = total;
      const tax = Math.round(subtotal * 0.05);
      const grandTotal = subtotal + tax;

      const orderData = {
        deliveryAddress: {
          street: formData.address,
          city: formData.city || 'Dhaka',
          state: 'Dhaka',
          zipCode: formData.zipCode || '1212'
        },
        paymentMethod: 'cash_on_delivery',
        customerInfo: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          phone: formData.phone,
          email: formData.email || user?.email || 'customer@email.com'
        },
        paymentDetails: {},
        totalAmount: grandTotal
      };

      const response = await api.post('/orders', orderData);
      
      if (response.status === 201) {
        alert('✅ Order placed successfully!');
        clearCart();
        navigate('/orders');
      }
    } catch (error) {
      console.error('❌ Checkout error:', error);
      alert('❌ ' + (error.response?.data?.message || 'Failed to place order. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  // ===== bKash Payment - Mock =====
  const handleBkashPayment = async () => {
    if (!bkashData.bkashNumber) {
      alert('Please provide your bKash number');
      return;
    }

    if (!bkashData.transactionId) {
      alert('Please provide transaction ID');
      return;
    }

    setLoading(true);

    try {
      const subtotal = total;
      const tax = Math.round(subtotal * 0.05);
      const grandTotal = subtotal + tax;

      // ✅ Create order first
      const orderData = {
        deliveryAddress: {
          street: formData.address,
          city: formData.city || 'Dhaka',
          state: 'Dhaka',
          zipCode: formData.zipCode || '1212'
        },
        paymentMethod: 'bkash',
        customerInfo: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          phone: formData.phone,
          email: formData.email || user?.email || 'customer@email.com'
        },
        paymentDetails: {
          bkashNumber: bkashData.bkashNumber,
          transactionId: bkashData.transactionId
        },
        totalAmount: grandTotal
      };

      const orderResponse = await api.post('/orders', orderData);
      const order = orderResponse.data.order;
      setOrderId(order._id);

      // ✅ Create mock payment with amount
      const paymentResponse = await api.post('/mock-payment/create', {
        orderId: order._id,
        amount: grandTotal,
        bkashNumber: bkashData.bkashNumber
      });

      if (paymentResponse.data.success) {
        // Redirect to mock payment page with amount
        window.location.href = `${paymentResponse.data.bkashURL}&amount=${grandTotal}`;
      }
    } catch (error) {
      console.error('bKash Payment Error:', error);
      alert('❌ ' + (error.response?.data?.message || 'Failed to initiate payment. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const handleBackToCheckout = () => {
    setStep(1);
  };

  const subtotal = total;
  const tax = Math.round(subtotal * 0.05);
  const grandTotal = subtotal + tax;

  if (cartItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p className="text-gray-500">Your cart is empty.</p>
        <Link to="/menu" className="mt-4 inline-block bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600">
          Back to Menu
        </Link>
      </div>
    );
  }

  // ============ STEP 2: Payment Page ============
  if (step === 2) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold">💳 Payment</h2>
          <button 
            onClick={handleBackToCheckout}
            className="text-orange-500 hover:text-orange-600 flex items-center gap-1"
          >
            <span>←</span> Back
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          {/* Order Total */}
          <div className="text-center mb-8 p-4 bg-gradient-to-r from-orange-50 to-orange-100 rounded-xl">
            <p className="text-gray-600 text-sm">Order Total</p>
            <p className="text-4xl font-bold text-orange-500">৳{grandTotal}</p>
          </div>

          {formData.paymentMethod === 'cash_on_delivery' ? (
            // ===== Cash on Delivery =====
            <div className="text-center py-8">
              <div className="text-7xl mb-4">💵</div>
              <h3 className="text-2xl font-bold mb-2 text-gray-800">Cash on Delivery</h3>
              <p className="text-gray-600 mb-6">
                Pay when your order arrives at your doorstep.
              </p>
              <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 text-left">
                <p className="text-green-700 flex items-center gap-2">✅ No additional charges</p>
                <p className="text-green-700 flex items-center gap-2">✅ Pay with cash</p>
                <p className="text-green-700 flex items-center gap-2">✅ Safe & secure</p>
              </div>
              <button
                onClick={handleCashOnDelivery}
                disabled={loading}
                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white py-3 rounded-xl hover:from-orange-600 hover:to-orange-700 disabled:bg-gray-400 transition text-lg font-semibold shadow-md"
              >
                {loading ? 'Processing...' : 'Confirm Order (Cash on Delivery)'}
              </button>
            </div>
          ) : (
            // ===== bKash Payment =====
            <div>
              <div className="text-center mb-6">
                <div className="flex justify-center mb-4">
                  <img 
                    src="https://www.sreelogo.com/wp-content/uploads/2023/05/bkash-vector-logo-design-sreelogo.jpg"
                    alt="bKash Logo"
                    className="h-16 w-auto object-contain"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/150x60?text=bKash';
                    }}
                  />
                </div>
                <h3 className="text-2xl font-bold text-gray-800">bKash Payment</h3>
                <p className="text-gray-500">Complete your payment via bKash</p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
                <p className="text-blue-700 font-semibold">📌 Please send payment to:</p>
                <p className="text-blue-600 text-lg font-bold">bKash Number: 01711111111</p>
                <p className="text-blue-600">Reference: FoodieHub Order</p>
                <p className="text-blue-500 text-sm mt-2">Amount: <span className="font-bold">৳{grandTotal}</span></p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-gray-700 mb-2 font-medium">Your bKash Number</label>
                  <input
                    type="text"
                    name="bkashNumber"
                    value={bkashData.bkashNumber}
                    onChange={handleBkashChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    placeholder="e.g. 017xxxxxxxx"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2 font-medium">Transaction ID</label>
                  <input
                    type="text"
                    name="transactionId"
                    value={bkashData.transactionId}
                    onChange={handleBkashChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    placeholder="Enter bKash transaction ID"
                    required
                  />
                </div>
              </div>

              <button
                onClick={handleBkashPayment}
                disabled={loading}
                className="w-full mt-6 bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 rounded-xl hover:from-blue-600 hover:to-blue-700 disabled:bg-gray-400 transition text-lg font-semibold shadow-md flex items-center justify-center gap-2"
              >
                {loading ? (
                  'Processing...'
                ) : (
                  <>
                    <img 
                      src="https://www.sreelogo.com/wp-content/uploads/2023/05/bkash-vector-logo-design-sreelogo.jpg"
                      alt="bKash"
                      className="h-5 w-auto"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                    Pay with bKash & Confirm Order
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ============ STEP 1: Checkout Form ============
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold">Checkout</h2>
        <Link to="/cart" className="text-orange-500 hover:text-orange-600 flex items-center gap-1">
          <span>←</span> Back to Cart
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Personal Information */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <h3 className="text-xl font-semibold mb-4">Personal Information</h3>
            
            <form onSubmit={handleCheckoutSubmit}>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-1">First Name *</label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-1">Last Name *</label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-1">Phone *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-1">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-medium mb-1">Address *</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition"
                  placeholder="Street address"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-1">City *</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-1">Zip Code</label>
                  <input
                    type="text"
                    name="zipCode"
                    value={formData.zipCode}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition"
                  />
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-gray-700 text-sm font-medium mb-1">Payment Method *</label>
                <div className="grid grid-cols-2 gap-3">
                  <div
                    className={`border-2 rounded-xl p-3 cursor-pointer transition flex items-center gap-3 ${
                      formData.paymentMethod === 'cash_on_delivery' 
                        ? 'border-orange-500 bg-orange-50' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setFormData({...formData, paymentMethod: 'cash_on_delivery'})}
                  >
                    <span className="text-2xl">💰</span>
                    <div>
                      <p className="font-medium text-sm">Cash on Delivery</p>
                      <p className="text-xs text-gray-500">Pay at delivery</p>
                    </div>
                  </div>
                  <div
                    className={`border-2 rounded-xl p-3 cursor-pointer transition flex items-center gap-3 ${
                      formData.paymentMethod === 'bkash' 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setFormData({...formData, paymentMethod: 'bkash'})}
                  >
                    <img 
                      src="https://www.sreelogo.com/wp-content/uploads/2023/05/bkash-vector-logo-design-sreelogo.jpg"
                      alt="bKash"
                      className="h-6 w-auto"
                      onError={(e) => { e.target.src = 'https://via.placeholder.com/60x30?text=bKash'; }}
                    />
                    <div>
                      <p className="font-medium text-sm">bKash</p>
                      <p className="text-xs text-gray-500">Mobile payment</p>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white py-3 rounded-xl hover:from-orange-600 hover:to-orange-700 transition text-lg font-semibold shadow-md"
              >
                Continue to Payment
              </button>
            </form>
          </div>
        </div>

        {/* Right Column - Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24 border border-gray-100">
            <h3 className="text-xl font-semibold mb-4">Your Order Items</h3>
            
            <div className="space-y-3 max-h-60 overflow-y-auto mb-4">
              {cartItems.map((item, index) => (
                <div key={index} className="flex justify-between items-center border-b pb-2">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-gray-500">x{item.quantity}</p>
                  </div>
                  <p className="text-orange-500 font-bold">৳{item.price * item.quantity}</p>
                </div>
              ))}
            </div>

            <div className="border-t pt-3 space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal:</span>
                <span className="font-bold">৳{subtotal}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Tax (5%):</span>
                <span className="font-bold">৳{tax}</span>
              </div>
              <div className="flex justify-between text-lg font-bold border-t pt-2">
                <span>Total:</span>
                <span className="text-orange-500">৳{grandTotal}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;