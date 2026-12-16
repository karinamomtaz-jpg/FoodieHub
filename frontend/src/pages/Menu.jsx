
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Menu = () => {
  const [foodItems, setFoodItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [quantities, setQuantities] = useState({});

  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Only the seven categories shown in the reference design
  const categories = [
    'All',
    'Breakfast',
    'Dinner',
    'Drinks',
    'Italian',
    'Lunch',
    'Mexican'
  ];

  // Category Icons
  const categoryIcons = {
    All: '📋',
    Breakfast: '🥞',
    Dinner: '🍽️',
    Drinks: '🥤',
    Italian: '🍝',
    Lunch: '🥪',
    Mexican: '🌮'
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const foodRes = await api.get('/food');

        const items = Array.isArray(foodRes.data)
          ? foodRes.data
          : [];

        setFoodItems(items);

        const qty = {};
        items.forEach((item) => {
          qty[item._id] = 1;
        });

        setQuantities(qty);
      } catch (error) {
        console.error('Error fetching food items:', error);
        setError(
          error.response?.data?.message || error.message
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleQuantityChange = (itemId, value) => {
    const newQty = parseInt(value, 10) || 1;

    setQuantities((prev) => ({
      ...prev,
      [itemId]: newQty > 0 ? newQty : 1
    }));
  };

  const handleAddToCart = async (item) => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      const quantity = quantities[item._id] || 1;

      await addToCart(item._id, quantity);

      alert(`✅ Added ${quantity}x ${item.name} to cart!`);
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('❌ Failed to add to cart.');
    }
  };

  const renderStars = (rating) => {
    const fullStars = Math.floor(rating || 0);
    const emptyStars = 5 - fullStars;

    let stars = '';

    for (let i = 0; i < fullStars; i++) {
      stars += '⭐';
    }

    for (let i = 0; i < emptyStars; i++) {
      stars += '☆';
    }

    return stars;
  };

  const filteredItems =
    selectedCategory === 'All'
      ? foodItems
      : foodItems.filter(
          (item) =>
            item.category?.trim().toLowerCase() ===
            selectedCategory.toLowerCase()
        );

  if (loading) {
    return (
      <div className="text-center py-10">
        Loading...
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-10 text-red-500">
        Error: {error}
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">

      {/* Menu Heading */}
      <h2 className="text-4xl font-bold text-center mb-4 text-gray-800">
        🍔 Our Exquisite Menu
      </h2>

      <p className="text-center text-gray-600 mb-8">
        A SYMPHONY OF FLAVORS
      </p>

      {/* Category Filter */}
      <div className="flex flex-wrap justify-center gap-2 mb-8">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-lg transition flex items-center gap-2 ${
              selectedCategory === cat
                ? 'bg-orange-500 text-white shadow-md'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            <span>{categoryIcons[cat]}</span>
            <span>{cat}</span>
          </button>
        ))}
      </div>

      {/* Food Items */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        {filteredItems.length === 0 ? (
          <p className="text-center text-gray-500 py-10 col-span-full">
            No items in this category.
          </p>
        ) : (
          filteredItems.map((item) => (
            <div
              key={item._id}
              className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition"
            >

              {/* Food Image */}
              <img
                src={
                  item.image ||
                  'https://via.placeholder.com/300x200?text=Food+Item'
                }
                alt={item.name}
                className="w-full h-48 object-cover"
              />

              <div className="p-4">

                {/* Name and Category */}
                <div className="flex justify-between items-start gap-2">
                  <h3 className="text-lg font-semibold text-gray-800">
                    {item.name}
                  </h3>

                  <span className="text-xs bg-orange-100 text-orange-600 px-2 py-1 rounded-full whitespace-nowrap">
                    {item.category}
                  </span>
                </div>

                {/* Rating */}
                <div className="flex items-center gap-1 mt-1">
                  <span className="text-sm">
                    {renderStars(item.rating || 0)}
                  </span>

                  <span className="text-xs text-gray-400">
                    ({item.rating || 0})
                  </span>
                </div>

                {/* Description */}
                <p className="text-gray-600 text-sm mt-1">
                  {item.description}
                </p>

                {/* Price */}
                <div className="flex justify-between items-center mt-3">
                  <p className="text-orange-500 font-bold text-lg">
                    ৳{item.price}
                  </p>
                </div>

                {/* Quantity and Add to Cart */}
                <div className="flex items-center gap-3 mt-3">

                  <label className="text-sm text-gray-600">
                    Qty:
                  </label>

                  <div className="flex items-center border rounded-lg">

                    <button
                      onClick={() =>
                        handleQuantityChange(
                          item._id,
                          (quantities[item._id] || 1) - 1
                        )
                      }
                      className="px-3 py-1 text-gray-600 hover:bg-gray-100 rounded-l-lg"
                    >
                      −
                    </button>

                    <input
                      type="number"
                      min="1"
                      value={quantities[item._id] || 1}
                      onChange={(e) =>
                        handleQuantityChange(
                          item._id,
                          e.target.value
                        )
                      }
                      className="w-12 text-center py-1 border-0 focus:outline-none"
                    />

                    <button
                      onClick={() =>
                        handleQuantityChange(
                          item._id,
                          (quantities[item._id] || 1) + 1
                        )
                      }
                      className="px-3 py-1 text-gray-600 hover:bg-gray-100 rounded-r-lg"
                    >
                      +
                    </button>

                  </div>

                  <button
                    className="flex-1 bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition text-sm"
                    onClick={() => handleAddToCart(item)}
                  >
                    ADD TO CART
                  </button>

                </div>
              </div>
            </div>
          ))
        )}

      </div>
    </div>
  );
};

export default Menu;
