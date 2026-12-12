import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [itemCount, setItemCount] = useState(0);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchCart();
    } else {
      setCartItems([]);
      setTotal(0);
      setItemCount(0);
    }
  }, [user]);

  const fetchCart = async () => {
    try {
      const response = await api.get('/cart');
      const items = response.data.items || [];
      setCartItems(items);
      setTotal(response.data.total || 0);
      
      // ✅ শুধু আলাদা Item এর সংখ্যা (Quantity নয়)
      setItemCount(items.length);
    } catch (error) {
      console.error('Error fetching cart:', error);
      setCartItems([]);
      setTotal(0);
      setItemCount(0);
    }
  };

  const addToCart = async (foodItemId, quantity = 1) => {
    try {
      const response = await api.post('/cart/add', { foodItemId, quantity });
      const items = response.data.items || [];
      setCartItems(items);
      setTotal(response.data.total || 0);
      
      // ✅ শুধু আলাদা Item এর সংখ্যা
      setItemCount(items.length);
      
      return response.data;
    } catch (error) {
      console.error('Error adding to cart:', error);
      throw error;
    }
  };

  const updateQuantity = async (foodItemId, newQuantity) => {
    try {
      if (newQuantity <= 0) {
        await removeFromCart(foodItemId);
        return;
      }
      const response = await api.put(`/cart/update/${foodItemId}`, { quantity: newQuantity });
      const items = response.data.items || [];
      setCartItems(items);
      setTotal(response.data.total || 0);
      
      // ✅ শুধু আলাদা Item এর সংখ্যা
      setItemCount(items.length);
    } catch (error) {
      console.error('Error updating quantity:', error);
    }
  };

  const removeFromCart = async (foodItemId) => {
    try {
      const response = await api.delete(`/cart/remove/${foodItemId}`);
      const items = response.data.items || [];
      setCartItems(items);
      setTotal(response.data.total || 0);
      
      // ✅ শুধু আলাদা Item এর সংখ্যা
      setItemCount(items.length);
    } catch (error) {
      console.error('Error removing from cart:', error);
    }
  };

  const clearCart = async () => {
    try {
      await api.delete('/cart/clear');
      setCartItems([]);
      setTotal(0);
      setItemCount(0);
    } catch (error) {
      console.error('Error clearing cart:', error);
    }
  };

  const getTotalItems = () => {
    return itemCount;
  };

  return (
    <CartContext.Provider value={{
      cartItems,
      total,
      itemCount,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      fetchCart,
      getTotalItems
    }}>
      {children}
    </CartContext.Provider>
  );
};