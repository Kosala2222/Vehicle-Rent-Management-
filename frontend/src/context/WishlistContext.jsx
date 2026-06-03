import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

const WishlistContext = createContext();

export const useWishlist = () => useContext(WishlistContext);

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState([]);
  const { user, token } = useAuth();

  useEffect(() => {
    const fetchWishlist = async () => {
      if (!user || !token) {
        setWishlist([]);
        return;
      }
      try {
        const res = await axios.get('http://localhost:5000/api/v1/wishlist');
        if (res.data.success) {
          setWishlist(res.data.data.map(item => item._id || item));
        }
      } catch (err) {
        console.error('Wishlist fetch error:', err.message);
      }
    };

    fetchWishlist();
  }, [user, token]);

  const toggleFavorite = async (vehicleId) => {
    if (!user) {
      return { success: false, message: 'Please log in to manage your favorites.' };
    }
    try {
      const res = await axios.post(`http://localhost:5000/api/v1/wishlist/${vehicleId}`);
      if (res.data.success) {
        setWishlist(res.data.data.map(item => item._id || item));
        return { success: true, message: res.data.message };
      }
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Failed to update favorites.'
      };
    }
  };

  const isFavorite = (vehicleId) => {
    return wishlist.includes(vehicleId);
  };

  return (
    <WishlistContext.Provider value={{ wishlist, toggleFavorite, isFavorite }}>
      {children}
    </WishlistContext.Provider>
  );
};
