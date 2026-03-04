import React, { useState, useEffect } from "react";
import { useParams, Link, useSearchParams } from "react-router-dom";
import { getOrderById } from "../api/order";

const OrderConfirmation = () => {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [trackingNumber, setTrackingNumber] = useState(null);

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const data = await getOrderById(id);
                setOrder(data);

                // Fetch shipment tracking number if order is confirmed
                if (data.status === 'CONFIRMED') {
                    try {
                        const response = await fetch(`http://localhost:5000/api/shipments/order/${id}`, {
                            credentials: 'include'
                        });
                        if (response.ok) {
                            const shipmentData = await response.json();
                            setTrackingNumber(shipmentData.shipment.trackingNumber);
                        }
                    } catch (err) {
                        console.error("Failed to load tracking number:", err);
                    }
                }
            } catch (err) {
                console.error("Failed to load order:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchOrder();
    }, [id]);

    if (loading) return <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center text-white">Loading Result...</div>;

    if (!order) return <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center text-red-400">Order not found.</div>;

    const isSuccess = order.status === 'CONFIRMED';
    const isCancelled = order.status === 'CANCELLED';
    const isPending = order.status === 'PENDING_PAYMENT';

    return (
        <div className="min-h-screen bg-white flex items-center justify-center p-4">
            <div className="max-w-3xl w-full bg-white p-10 rounded-3xl shadow-2xl text-center">

                {isSuccess && (
                    <div className="mb-8">
                        <div className="w-24 h-24 bg-emerald-500/50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <svg className="w-14 h-14 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
                            </svg>
                        </div>
                        <h1 className="text-4xl font-bold text-green-600 mb-3">Order Confirmed!</h1>
                        <p className="text-gray-500 text-lg">Thank you for your purchase.</p>
                        {order.invoiceNumber && (
                            <p className="text-base text-purple-500 mt-3 font-mono">Invoice: {order.invoiceNumber}</p>
                        )}
                    </div>
                )}

                {isCancelled && (
                    <div className="mb-8">
                        <div className="w-24 h-24 bg-red-500/30 rounded-full flex items-center justify-center mx-auto mb-6">
                            <svg className="w-14 h-14 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path>
                            </svg>
                        </div>
                        <h1 className="text-4xl font-bold text-red-400 mb-3">Payment Failed</h1>
                        <p className="text-gray-400 text-lg">Your order has been cancelled.</p>
                    </div>
                )}

                {isPending && (
                    <div className="mb-8">
                        <div className="w-24 h-24 bg-yellow-500/30 rounded-full flex items-center justify-center mx-auto mb-6">
                            <svg className="w-14 h-14 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            </svg>
                        </div>
                        <h1 className="text-4xl font-bold text-white mb-3">Payment Pending</h1>
                        <p className="text-gray-400 text-lg">Your payment is processing. Please check back later.</p>
                    </div>
                )}

                <div className="bg-gray-800/20 p-8 rounded-2xl text-left mb-8">
                    <h3 className="text-2xl font-bold mb-6 text-white border-b border-gray-600 pb-3">Order Details</h3>
                    <div className="space-y-4">
                        {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center">
                                <span className="text-white text-lg">{item.name} <span className="text-gray-400">x{item.quantity}</span></span>
                                <span className="font-mono text-emerald-500 font-bold text-lg">${(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                        ))}
                        <div className="flex justify-between items-center pt-6 border-t border-gray-600 font-bold text-xl">
                            <span className="text-white">Total</span>
                            <span className="text-white">${order.totalAmount.toFixed(2)}</span>
                        </div>
                    </div>
                </div>

                <div className="flex justify-center gap-4">
                    <Link to="/" className="px-8 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-xl transition-all font-semibold">
                        Back to Home
                    </Link>
                    {isSuccess && trackingNumber && (
                        <Link to={`/track/${trackingNumber}`} className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all font-semibold">
                            Track Order
                        </Link>
                    )}
                    {isCancelled && (
                        <Link to="/" className="px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition-all font-semibold">
                            Shop Again
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
};

export default OrderConfirmation;
