import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext'; // Assuming AuthContext exists

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
    const { user } = useAuth();
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(false);

    const fetchCart = async () => {
        if (!user) {
            setCart(null);
            return;
        }
        try {
            setLoading(true);
            const res = await axios.get('http://localhost:5000/api/cart', { withCredentials: true });
            setCart(res.data);
        } catch (error) {
            console.error("Error fetching cart:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, [user]);

    const addToCart = async (productId, quantity) => {
        try {
            const res = await axios.post('http://localhost:5000/api/cart', { productId, quantity }, { withCredentials: true });
            setCart(res.data.cart);
            return { success: true, message: "Added to cart" };
        } catch (error) {
            console.error("Error adding to cart:", error);
            return { success: false, message: error.response?.data?.message || "Failed to add to cart" };
        }
    };

    const removeFromCart = async (productId) => {
        try {
            const res = await axios.delete(`http://localhost:5000/api/cart/${productId}`, { withCredentials: true });
            setCart(res.data.cart);
        } catch (error) {
            console.error("Error removing from cart:", error);
        }
    };

    const updateCartItem = async (productId, quantity) => {
        try {
            const res = await axios.put(`http://localhost:5000/api/cart/${productId}`, { quantity }, { withCredentials: true });
            setCart(res.data.cart);
        } catch (error) {
            console.error("Error updating cart:", error);
            alert(error.response?.data?.message || "Failed to update quantity");
        }
    };

    return (
        <CartContext.Provider value={{ cart, loading, addToCart, removeFromCart, updateCartItem, fetchCart }}>
            {children}
        </CartContext.Provider>
    );
};
