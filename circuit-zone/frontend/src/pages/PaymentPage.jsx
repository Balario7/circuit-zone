import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getOrderById, processPayment } from "../api/order";

const PaymentPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const data = await getOrderById(id);
                setOrder(data);
                if (data.status !== 'PENDING_PAYMENT') {
                    navigate(`/order-confirmation/${id}`);
                }
            } catch (err) {
                console.error("Failed to load order:", err);
                setError("Failed to load order details.");
            } finally {
                setLoading(false);
            }
        };

        fetchOrder();
    }, [id, navigate]);

    const handlePayment = async () => {
        setProcessing(true);
        setError("");

        setTimeout(async () => {
            try {
                const response = await processPayment(id);

                if (response.status === 'SUCCESS') {
                    navigate(`/order-confirmation/${id}`);
                } else if (response.status === 'FAILED') {
                    navigate(`/order-confirmation/${id}?error=Payment Failed`);
                } else {
                    navigate(`/order-confirmation/${id}?status=pending`);
                }

            } catch (err) {
                console.error("Payment error:", err);
                setError("Payment processing error. Please try again.");
            } finally {
                setProcessing(false);
            }
        }, 1500);
    };

    if (loading) return <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center text-white">Loading Order...</div>;
    if (error) return <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center text-red-400">{error}</div>;

    return (
        <div className="min-h-screen bg-white flex items-center justify-center p-4">
            <div className="max-w-2xl w-full bg-white p-10 rounded-3xl shadow-2xl text-center">
                <h1 className="text-4xl font-bold mb-4 text-black-500">Payment Gateway (Mock)</h1>

                <div className="mb-8">
                    <p className="text-gray-500 mb-3 text-lg">Total Amount to Pay</p>
                    <div className="text-6xl font-mono text-emerald-500 font-bold mb-3">
                        ${order?.totalAmount.toFixed(2)}
                    </div>
                    <p className="text-sm text-gray-500">Order ID: {order?._id}</p>
                </div>

                <div className="bg-gray-800/20 p-6 rounded-2xl mb-8 text-left">
                    <p className="text-white font-semibold mb-3"><strong>Note:</strong> This is a simulation.</p>
                    <ul className="list-disc ml-5 space-y-2 text-gray-500">
                        <li>70% chance of Success</li>
                        <li>20% chance of Failure</li>
                        <li>10% chance of Pending</li>
                    </ul>
                </div>

                <button
                    onClick={handlePayment}
                    disabled={processing}
                    className="w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-600 hover:via-teal-600 hover:to-emerald-700 text-white font-bold py-5 px-8 rounded-2xl transition-all transform hover:scale-[1.02] shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center text-xl"
                >
                    {processing ? (
                        <span className="flex items-center">
                            <svg className="animate-spin -ml-1 mr-3 h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Processing Payment...
                        </span>
                    ) : (
                        "Pay Now"
                    )}
                </button>
            </div>
        </div>
    );
};

export default PaymentPage;
