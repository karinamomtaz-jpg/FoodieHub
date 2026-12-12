import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';

const OrderTracking = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await api.get(`/orders/track/${orderId}`);
        setOrder(response.data);
      } catch (error) {
        console.error('Error fetching order:', error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [orderId]);

  const getStatusStep = (status) => {
    const steps = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered'];
    return steps.indexOf(status);
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-gray-400',
      confirmed: 'bg-blue-500',
      preparing: 'bg-yellow-500',
      out_for_delivery: 'bg-purple-500',
      delivered: 'bg-green-500'
    };
    return colors[status] || 'bg-gray-400';
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: 'Order Placed',
      confirmed: 'Order Confirmed',
      preparing: 'Preparing Food',
      out_for_delivery: 'Out for Delivery',
      delivered: 'Delivered'
    };
    return labels[status] || status;
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p className="text-gray-500">Loading order details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p className="text-red-500">Error: {error}</p>
        <Link to="/orders" className="mt-4 inline-block bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600">
          Back to Orders
        </Link>
      </div>
    );
  }

  const currentStep = getStatusStep(order?.status || 'pending');
  const steps = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered'];

  return (
    <div className="container mx-auto px-4 py-8">
      <h2 className="text-3xl font-bold mb-6">📍 Track Your Order</h2>
      
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <p className="text-sm text-gray-500">Order ID: #{orderId?.slice(-8)}</p>
            <p className="text-sm text-gray-500">
              Placed on: {order?.orderDate ? new Date(order.orderDate).toLocaleDateString() : 'N/A'}
            </p>
          </div>
          <span className={`px-3 py-1 rounded-full text-white text-sm ${getStatusColor(order?.status || 'pending')}`}>
            {getStatusLabel(order?.status || 'pending')}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="relative pt-6">
          <div className="flex justify-between">
            {steps.map((step, index) => (
              <div key={step} className="flex flex-col items-center flex-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm ${
                  index <= currentStep ? getStatusColor(step) : 'bg-gray-300'
                }`}>
                  {index + 1}
                </div>
                <p className={`text-xs mt-2 ${index <= currentStep ? 'text-gray-800 font-semibold' : 'text-gray-400'}`}>
                  {getStatusLabel(step)}
                </p>
                {index < steps.length - 1 && (
                  <div className={`w-full h-1 mt-2 ${index < currentStep ? 'bg-orange-500' : 'bg-gray-300'}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 text-center">
          {order?.status === 'delivered' ? (
            <p className="text-green-500 font-bold">✅ Your order has been delivered!</p>
          ) : order?.status === 'cancelled' ? (
            <p className="text-red-500 font-bold">❌ Your order has been cancelled.</p>
          ) : (
            <p className="text-gray-600">Your order is being processed. Estimated delivery: 30-45 minutes</p>
          )}
        </div>
      </div>

      <Link to="/orders" className="inline-block bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600">
        ← Back to Orders
      </Link>
    </div>
  );
};

export default OrderTracking;