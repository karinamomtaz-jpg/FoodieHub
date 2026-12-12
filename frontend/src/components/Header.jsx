import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Header = () => {
  const { user, logout } = useAuth();
  const { getTotalItems } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const itemCount = getTotalItems();

  return (
    <header className="bg-orange-500 text-white shadow-lg sticky top-0 z-50">
      <nav className="container mx-auto px-4 py-4 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold">
          🍔 FoodieHub
        </Link>
        
        <div className="flex items-center space-x-6">
          <Link to="/" className="hover:text-orange-200">Home</Link>
          <Link to="/menu" className="hover:text-orange-200">Menu</Link>
          <Link to="/about" className="hover:text-orange-200">About</Link>
          
          {user?.role !== 'admin' && (
            <Link to="/cart" className="hover:text-orange-200 relative">
              🛒 Cart
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-4 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </Link>
          )}
          
          {user && user.role !== 'admin' && (
            <Link to="/orders" className="hover:text-orange-200">📦 Orders</Link>
          )}
          
          {user?.role === 'admin' && (
            <Link to="/admin" className="hover:text-orange-200 font-semibold">Admin</Link>
          )}
          
          {user ? (
            <div className="flex items-center space-x-4">
              <span className="hidden sm:inline">{user.name}</span>
              <button 
                onClick={handleLogout} 
                className="bg-red-500 px-4 py-2 rounded-lg hover:bg-red-600 transition"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-4">
              <Link to="/login" className="bg-white text-orange-500 px-4 py-2 rounded-lg hover:bg-orange-100 transition">
                Login
              </Link>
              <Link to="/register" className="bg-orange-600 px-4 py-2 rounded-lg hover:bg-orange-700 transition">
                Register
              </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Header;