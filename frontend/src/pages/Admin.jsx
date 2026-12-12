import React, { useState, useEffect } from 'react';
import api from '../utils/api';

const Admin = () => {
  const [foodItems, setFoodItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('menu');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Italian',
    image: '',
    ingredients: ''
  });

  const categories = ['Breakfast', 'Lunch', 'Dinner', 'Italian', 'Mexican', 'Chinese', 'Japanese',
    'Indian', 'Seafood', 'Soups', 'Desserts', 'Drinks', 'Appetizers', 'Sides', 'Spicy Specials',
    'Kids Menu', 'Healthy Choices', 'Best Sellers', "Chef's Special", 'Combo Meals'];
  const statusOptions = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];

  useEffect(() => {
    fetchFoodItems();
    fetchOrders();
  }, []);

  const fetchFoodItems = async () => {
    try {
      const response = await api.get('/admin/food');
      setFoodItems(response.data);
    } catch (error) {
      console.error('Error fetching food:', error);
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await api.get('/admin/orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        price: parseFloat(formData.price),
        ingredients: formData.ingredients.split(',').map(i => i.trim())
      };

      if (editingItem) {
        await api.put(`/admin/food/${editingItem._id}`, data);
        alert(' Food item updated successfully!');
      } else {
        await api.post('/admin/food', data);
        alert('Food item added successfully!');
      }
      
      setShowAddForm(false);
      setEditingItem(null);
      setFormData({ name: '', description: '', price: '', category: 'Italian', image: '', ingredients: '' });
      fetchFoodItems();
    } catch (error) {
      console.error('Error:', error);
      alert('❌ Failed to save item. Please check console for details.');
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this item?')) {
      try {
        await api.delete(`/admin/food/${id}`);
        alert(' Item deleted successfully!');
        fetchFoodItems();
      } catch (error) {
        console.error('Error:', error);
        alert('❌ Failed to delete item');
      }
    }
  };

  const handleEdit = (item) => {
    console.log('✏️ Editing item:', item);
    setEditingItem(item);
    setFormData({
      name: item.name || '',
      description: item.description || '',
      price: item.price || '',
      category: item.category || 'Italian',
      image: item.image || '',
      ingredients: item.ingredients?.join(', ') || ''
    });
    setShowAddForm(true);
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await api.put(`/admin/orders/${orderId}/status`, { status: newStatus });
      alert('Order status updated!');
      fetchOrders();
    } catch (error) {
      console.error('Error updating order:', error);
      alert('❌ Failed to update order status');
    }
  };

  // Generate star rating display (Display only - User Rating)
  const renderStars = (rating) => {
    const fullStars = Math.floor(rating || 0);
    const emptyStars = 5 - fullStars;
    let stars = '';
    for (let i = 0; i < fullStars; i++) stars += '⭐';
    for (let i = 0; i < emptyStars; i++) stars += '☆';
    return stars;
  };

  if (loading) return <div className="text-center py-10">Loading...</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <h2 className="text-3xl font-bold mb-6">Admin Panel</h2>
      
      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b">
        <button
          onClick={() => setActiveTab('menu')}
          className={`px-4 py-2 font-semibold ${activeTab === 'menu' ? 'border-b-2 border-orange-500 text-orange-500' : 'text-gray-600'}`}
        >
          📋 Menu Items
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2 font-semibold ${activeTab === 'orders' ? 'border-b-2 border-orange-500 text-orange-500' : 'text-gray-600'}`}
        >
          📦 Orders
        </button>
      </div>

      {activeTab === 'menu' && (
        <>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold">Manage Menu Items</h3>
            <button
              onClick={() => {
                setShowAddForm(!showAddForm);
                setEditingItem(null);
                setFormData({ name: '', description: '', price: '', category: 'Italian', image: '', ingredients: '' });
              }}
              className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600"
            >
              {showAddForm ? 'Cancel' : '+ Add New Item'}
            </button>
          </div>

          {showAddForm && (
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h4 className="text-lg font-bold mb-4">
                {editingItem ? '✏️ Edit Food Item' : '➕ Add New Food Item'}
              </h4>
              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 mb-2">Product Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Enter product name"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Category</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Price (BDT)</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Enter price"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Image URL</label>
                  <input
                    type="text"
                    name="image"
                    value={formData.image}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-gray-700 mb-2">Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    rows="2"
                    placeholder="Enter product description"
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-gray-700 mb-2">Ingredients (comma separated)</label>
                  <input
                    type="text"
                    name="ingredients"
                    value={formData.ingredients}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Tomato, Cheese, Basil"
                  />
                </div>
                <div className="md:col-span-2 flex gap-4">
                  <button type="submit" className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600">
                    {editingItem ? 'Update Item' : 'Add to Menu'}
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left">Image</th>
                    <th className="px-4 py-3 text-left">Name</th>
                    <th className="px-4 py-3 text-left">Category</th>
                    <th className="px-4 py-3 text-left">Price</th>
                    <th className="px-4 py-3 text-left">Rating</th>
                    <th className="px-4 py-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {foodItems.map((item) => (
                    <tr key={item._id} className="border-t hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <img src={item.image || 'https://via.placeholder.com/50'} alt={item.name} className="w-12 h-12 object-cover rounded" />
                      </td>
                      <td className="px-4 py-3 font-medium">{item.name}</td>
                      <td className="px-4 py-3">{item.category}</td>
                      <td className="px-4 py-3 text-orange-500 font-bold">৳{item.price}</td>
                      <td className="px-4 py-3">{renderStars(item.rating || 0)}</td>
                      <td className="px-4 py-3">
                        <button 
                          onClick={() => handleEdit(item)} 
                          className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 text-sm mr-2"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => handleDelete(item._id)} 
                          className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 text-sm"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === 'orders' && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <h3 className="text-xl font-semibold p-4 border-b">📦 All Orders</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left">Order ID</th>
                  <th className="px-4 py-3 text-left">User</th>
                  <th className="px-4 py-3 text-left">Items</th>
                  <th className="px-4 py-3 text-left">Total</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-8 text-gray-500">No orders yet</td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order._id} className="border-t hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm">{order._id.slice(-6)}</td>
                      <td className="px-4 py-3">{order.user?.name || 'Unknown'}</td>
                      <td className="px-4 py-3">
                        {order.items?.map((item, i) => (
                          <span key={i} className="text-sm block">{item.name} x{item.quantity}</span>
                        ))}
                      </td>
                      <td className="px-4 py-3 font-bold text-orange-500">৳{order.totalAmount}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded text-sm ${
                          order.orderStatus === 'delivered' ? 'bg-green-100 text-green-600' :
                          order.orderStatus === 'cancelled' ? 'bg-red-100 text-red-600' :
                          order.orderStatus === 'confirmed' ? 'bg-blue-100 text-blue-600' :
                          order.orderStatus === 'preparing' ? 'bg-yellow-100 text-yellow-600' :
                          order.orderStatus === 'out_for_delivery' ? 'bg-purple-100 text-purple-600' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                          {order.orderStatus?.replace('_', ' ').toUpperCase()}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={order.orderStatus}
                          onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                          className="border rounded px-2 py-1 text-sm"
                        >
                          {statusOptions.map((status) => (
                            <option key={status} value={status}>
                              {status.replace('_', ' ').toUpperCase()}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;