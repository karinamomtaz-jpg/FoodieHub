import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const [foodItems, setFoodItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantities, setQuantities] = useState({});
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFood = async () => {
      try {
        const response = await api.get('/food');
        setFoodItems(response.data.slice(0, 4));
        const qty = {};
        response.data.slice(0, 4).forEach(item => {
          qty[item._id] = 1;
        });
        setQuantities(qty);
      } catch (error) {
        console.error('Error fetching food:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchFood();
  }, []);

  const handleQuantityChange = (itemId, value) => {
    const newQty = parseInt(value) || 1;
    setQuantities(prev => ({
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
      console.error('Error:', error);
      alert('❌ Failed to add to cart.');
    }
  };

  const renderStars = (rating) => {
    const fullStars = Math.floor(rating || 0);
    const emptyStars = 5 - fullStars;
    let stars = '';
    for (let i = 0; i < fullStars; i++) stars += '⭐';
    for (let i = 0; i < emptyStars; i++) stars += '☆';
    return stars;
  };

  if (loading) {
    return <div className="text-center py-10">Loading...</div>;
  }

  return (
    <div>
      {/* Hero Section - Original Normal Design */}
      <section className="bg-gradient-to-r from-orange-500 to-red-600 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-4">
            🍔 We're Serious For Food & Delivery
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-2xl mx-auto">
            Best cooks and best delivery guys all at your service. Hot tasty food will reach you in 60 minutes.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/menu" className="bg-white text-orange-500 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-gray-100">
              Browse Menu
            </Link>
            {/* ✅ Food Promotional Video */}
            <a 
              href="https://www.youtube.com/watch?v=8rTnizwrCOY" 
              target="_blank" 
              rel="noopener noreferrer"
              className="bg-orange-600 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-orange-700 inline-flex items-center justify-center gap-2"
            >
              <span>▶</span> Watch Video
            </a>
          </div>
        </div>
      </section>

      {/* Special Offers */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-4">Today's Special Offers</h2>
          <p className="text-gray-600 text-center mb-12 max-w-2xl mx-auto">
            Savor the extraordinary with our culinary masterpieces crafted to perfection.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {foodItems.map((item) => (
              <div key={item._id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition">
                <img src={item.image || 'https://via.placeholder.com/300'} alt={item.name} className="w-full h-48 object-cover" />
                <div className="p-4">
                  <h3 className="text-lg font-semibold">{item.name}</h3>
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-sm">{renderStars(item.rating || 0)}</span>
                    <span className="text-xs text-gray-400">({item.rating || 0})</span>
                  </div>
                  <p className="text-gray-500 text-sm">{item.description?.substring(0, 50)}...</p>
                  <div className="flex justify-between items-center mt-3">
                    <span className="text-orange-500 font-bold">৳{item.price}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex items-center border rounded-lg">
                      <button
                        onClick={() => handleQuantityChange(item._id, (quantities[item._id] || 1) - 1)}
                        className="px-2 py-1 text-gray-600 hover:bg-gray-100 rounded-l-lg"
                      >
                        −
                      </button>
                      <span className="px-2 py-1 min-w-[25px] text-center text-sm">{quantities[item._id] || 1}</span>
                      <button
                        onClick={() => handleQuantityChange(item._id, (quantities[item._id] || 1) + 1)}
                        className="px-2 py-1 text-gray-600 hover:bg-gray-100 rounded-r-lg"
                      >
                        +
                      </button>
                    </div>
                    <button 
                      onClick={() => handleAddToCart(item)}
                      className="flex-1 bg-orange-500 text-white px-3 py-1 rounded-lg hover:bg-orange-600 text-sm"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="text-center mt-8">
            <Link to="/menu" className="bg-orange-500 text-white px-8 py-3 rounded-lg hover:bg-orange-600">
              Show More
            </Link>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-4xl font-bold mb-6">Epicurean Elegance</h2>
            <p className="text-xl text-gray-700 mb-8">
              Where Flavors Dance & Memories Bloom
            </p>
            <p className="text-gray-600 mb-8">
              "In our kitchen, passion meets precision. We craft not just meals, but culinary journeys that linger on the palate and in the heart."
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-orange-50 p-4 rounded-lg">
                <span className="text-2xl">🌍</span>
                <p className="font-semibold mt-2">Global Cuisine</p>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg">
                <span className="text-2xl">👨‍🍳</span>
                <p className="font-semibold mt-2">Expert Chefs</p>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg">
                <span className="text-2xl">🚀</span>
                <p className="font-semibold mt-2">Fast Delivery</p>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg">
                <span className="text-2xl">❤️</span>
                <p className="font-semibold mt-2">Quality Food</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;