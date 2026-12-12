import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [ratingData, setRatingData] = useState({
    orderId: '',
    foodItemId: '',
    rating: 0,
    review: ''
  });

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await api.get('/orders');
        setOrders(response.data);
      } catch (error) {
        console.error('Error fetching orders:', error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-gray-100 text-gray-600',
      confirmed: 'bg-blue-100 text-blue-600',
      preparing: 'bg-yellow-100 text-yellow-600',
      out_for_delivery: 'bg-purple-100 text-purple-600',
      delivered: 'bg-green-100 text-green-600',
      cancelled: 'bg-red-100 text-red-600'
    };
    return colors[status] || 'bg-gray-100 text-gray-600';
  };

  const openRatingModal = (order) => {
    setSelectedOrder(order);
    setRatingData({
      orderId: order._id,
      foodItemId: order.items[0]?.foodItem || '',
      rating: 0,
      review: ''
    });
    setShowRatingModal(true);
  };

  const closeRatingModal = () => {
    setShowRatingModal(false);
    setSelectedOrder(null);
    setRatingData({ orderId: '', foodItemId: '', rating: 0, review: '' });
  };

  const handleRatingChange = (value) => {
    setRatingData({ ...ratingData, rating: value });
  };

  const handleReviewChange = (e) => {
    setRatingData({ ...ratingData, review: e.target.value });
  };

  const handleSubmitRating = async (e) => {
    e.preventDefault();
    if (ratingData.rating === 0) {
      alert('Please select a rating first!');
      return;
    }
    try {
      await api.post('/ratings', {
        orderId: ratingData.orderId,
        foodItemId: ratingData.foodItemId,
        rating: ratingData.rating,
        review: ratingData.review
      });
      alert('✅ Thank you for your rating!');
      closeRatingModal();
      // Refresh orders
      const response = await api.get('/orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Error submitting rating:', error);
      alert('❌ Failed to submit rating. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p className="text-gray-500">Loading orders...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p className="text-red-500">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h2 className="text-3xl font-bold mb-6 text-gray-900">📦 Order History</h2>
      
      {orders.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-500 text-lg">You haven't placed any orders yet.</p>
          <Link to="/menu" className="mt-4 inline-block bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
              <div className="flex justify-between items-start border-b pb-3">
                <div>
                  <p className="text-sm text-gray-500">Order ID: #{order._id.slice(-8)}</p>
                  <p className="text-sm text-gray-500">
                    Date: {new Date(order.createdAt).toLocaleDateString()} {new Date(order.createdAt).toLocaleTimeString()}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(order.orderStatus)}`}>
                  {order.orderStatus?.replace('_', ' ').toUpperCase()}
                </span>
              </div>
              
              <div className="py-3">
                {order.items?.map((item, index) => (
                  <div key={index} className="flex justify-between items-center py-1">
                    <span>{item.name} x{item.quantity}</span>
                    <span className="text-orange-500">৳{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
              
              <div className="border-t pt-3 flex justify-between items-center">
                <span className="font-bold text-gray-900">Total: ৳{order.totalAmount}</span>
                <div className="flex gap-3">
                  <Link 
                    to={`/track/${order._id}`}
                    className="bg-orange-500 text-white px-4 py-1.5 rounded-lg hover:bg-orange-600 transition text-sm font-medium"
                  >
                    Track Order
                  </Link>
                  
                  {/* ✅ Rating Button - Delivered order*/}
                  {order.orderStatus === 'delivered' && (
                    <button
                      onClick={() => openRatingModal(order)}
                      className="bg-blue-500 text-white px-4 py-1.5 rounded-lg hover:bg-blue-600 transition text-sm font-medium"
                    >
                      ⭐ Rate Order
                    </button>
                  )}
                  <span className="text-sm text-gray-500">
  {order.paymentMethod === 'cash_on_delivery' ? 'Cash on Delivery' : 
   order.paymentMethod === 'bkash' ? 'bKash' :
   order.paymentMethod === 'stripe' ? 'Stripe' :
   order.paymentMethod === 'nagad' ? 'Nagad' : 'Online'}
</span>
                  
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Rating Modal */}
      {showRatingModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900">⭐ Rate Your Order</h3>
              <button
                onClick={closeRatingModal}
                className="text-gray-400 hover:text-gray-600 text-3xl leading-none"
              >
                ×
              </button>
            </div>
            
            <p className="text-gray-600 mb-4">
              How was your experience with{' '}
              <span className="font-semibold text-gray-800">
                {selectedOrder?.items[0]?.name}
              </span>?
            </p>
            
            <form onSubmit={handleSubmitRating}>
              {/* Star Rating */}
              <div className="flex justify-center gap-3 mb-3">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => handleRatingChange(star)}
                    className={`text-5xl transition transform hover:scale-110 ${
                      ratingData.rating >= star ? 'text-yellow-400' : 'text-gray-300 hover:text-yellow-200'
                    }`}
                  >
                    ★
                  </button>
                ))}
              </div>
              
              <div className="text-center text-sm font-medium mb-4 h-6">
                {ratingData.rating === 0 && <span className="text-gray-400">Select a rating</span>}
                {ratingData.rating === 1 && <span className="text-red-500">😞 Terrible</span>}
                {ratingData.rating === 2 && <span className="text-orange-400">😕 Poor</span>}
                {ratingData.rating === 3 && <span className="text-yellow-500">😊 Good</span>}
                {ratingData.rating === 4 && <span className="text-blue-500">😄 Very Good</span>}
                {ratingData.rating === 5 && <span className="text-green-500">🤩 Excellent!</span>}
              </div>
              
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-medium mb-2">Your Review (Optional)</label>
                <textarea
                  value={ratingData.review}
                  onChange={handleReviewChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 transition"
                  rows="3"
                  placeholder="Share your experience with this dish..."
                />
              </div>
              
              <button
                type="submit"
                disabled={ratingData.rating === 0}
                className="w-full bg-orange-500 text-white py-3 rounded-xl hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition font-semibold text-lg"
              >
                {ratingData.rating === 0 ? 'Select a Rating First' : 'Submit Rating'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderHistory;