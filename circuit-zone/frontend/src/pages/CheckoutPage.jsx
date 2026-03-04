import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { createOrder } from "../api/order";

const CheckoutPage = () => {
    const { cart, loading } = useCart();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        street: "",
        city: "",
        zip: "",
        country: ""
    });
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (!loading && (!cart || cart.items.length === 0)) {
            navigate("/cart");
        }
    }, [cart, loading, navigate]);

    const calculateTotal = () => {
        if (!cart || !cart.items) return 0;
        return cart.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setIsSubmitting(true);

        try {
            const orderData = {
                shippingAddress: formData
            };
            const response = await createOrder(orderData);
            navigate(`/payment/${response.order._id}`);
        } catch (err) {
            console.error("Order creation failed:", err);
            setError(err.response?.data?.message || "Failed to place order.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) return <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center text-white">Loading...</div>;

    return (
        <div className="min-h-screen bg-white py-12 px-4">
            <div className="max-w-5xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Order Summary */}
                    <div className="bg-white p-8 rounded-3xl shadow-2xl">
                        <h2 className="text-2xl font-bold mb-6 text-purple-500">Order Summary</h2>
                        <div className="space-y-3 mb-6">
                            {cart?.items.map((item) => (
                                <div key={item._id || item.product} className="flex justify-between items-center bg-gray-300/40 p-4 rounded-xl">
                                    <span className="font-medium text-black">{item.name} <span className="text-green-500 text-sm">x{item.quantity}</span></span>
                                    <span className="text-emerald-400 font-mono font-bold">${(item.price * item.quantity).toFixed(2)}</span>
                                </div>
                            ))}
                        </div>
                        <div className="pt-4 border-t border-gray-500 flex justify-between items-center">
                            <span className="text-xl font-bold text-white">Total</span>
                            <span className="text-2xl font-bold text-purple-500">${calculateTotal().toFixed(2)}</span>
                        </div>
                    </div>

                    {/* Shipping Form */}
                    <div className="bg-white p-8 rounded-3xl shadow-2xl">
                        <h2 className="text-2xl font-bold mb-6 text-blue-500">Shipping Address</h2>
                        {error && <div className="mb-4 p-3 bg-red-500/30 border border-red-400 rounded-lg text-red-200">{error}</div>}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <input
                                    type="text"
                                    name="street"
                                    placeholder="Street Address"
                                    value={formData.street}
                                    onChange={handleChange}
                                    required
                                    className="w-full bg-gray-200 border-0 rounded-xl p-4 text-black placeholder-grey-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <input
                                    type="text"
                                    name="city"
                                    placeholder="City"
                                    value={formData.city}
                                    onChange={handleChange}
                                    required
                                    className="w-full bg-gray-200 border-0 rounded-xl p-4 text-black placeholder-grey-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                                />
                                <input
                                    type="text"
                                    name="zip"
                                    placeholder="ZIP Code"
                                    value={formData.zip}
                                    onChange={handleChange}
                                    required
                                    className="w-full bg-gray-200 border-0 rounded-xl p-4 text-black placeholder-grey-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                                />
                            </div>
                            <div>
                                <input
                                    type="text"
                                    name="country"
                                    placeholder="Country"
                                    value={formData.country}
                                    onChange={handleChange}
                                    required
                                    className="w-full bg-gray-200 border-0 rounded-xl p-4 text-black placeholder-grey-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full mt-6 bg-gradient-to-r from-purple-600 via-purple-500 to-blue-500 hover:from-purple-700 hover:via-purple-600 hover:to-blue-600 text-white font-bold py-4 px-6 rounded-xl transition-all transform hover:scale-[1.02] shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isSubmitting ? "Placing Order..." : "Place Order & Pay"}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CheckoutPage;
