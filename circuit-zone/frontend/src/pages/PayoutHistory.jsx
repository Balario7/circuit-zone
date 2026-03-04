import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const PayoutHistory = () => {
    const [payouts, setPayouts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchPayouts = async () => {
            try {
                const res = await fetch("http://localhost:5000/api/payouts/earnings", {
                    method: "GET",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include"
                });
                const data = await res.json();
                if (data.success) {
                    setPayouts(data.payouts);
                } else {
                    setError(data.message);
                }
            } catch (err) {
                setError("Failed to fetch payout history");
            } finally {
                setLoading(false);
            }
        };

        fetchPayouts();
    }, []);

    if (loading) return <div className="p-4">Loading payout history...</div>;
    if (error) return <div className="p-4 text-red-500">Error: {error}</div>;

    return (
        <div className="container mx-auto p-4">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold">Payout History</h1>
                    <p className="text-gray-500">Complete record of all earnings and payouts</p>
                </div>
                <Link to="/earnings" className="text-blue-600 hover:underline">
                    Back to Earnings
                </Link>
            </div>

            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-100 text-gray-600 uppercase text-xs">
                                <th className="p-4">Created Date</th>
                                <th className="p-4">Invoice #</th>
                                <th className="p-4">Order Amount</th>
                                <th className="p-4">Fees & Commission</th>
                                <th className="p-4">Net Earning</th>
                                <th className="p-4">Expected Release</th>
                                <th className="p-4">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {payouts.map((payout) => (
                                <tr key={payout._id} className="border-b hover:bg-gray-50 transition-colors">
                                    <td className="p-4 text-sm">{new Date(payout.createdAt).toLocaleDateString()}</td>
                                    <td className="p-4 text-sm font-mono">{payout.order?.invoiceNumber || 'N/A'}</td>
                                    <td className="p-4 text-sm">${payout.orderAmount.toFixed(2)}</td>
                                    <td className="p-4 text-sm text-red-500">-${(payout.commissionAmount + payout.gatewayFeeAmount).toFixed(2)}</td>
                                    <td className="p-4 text-sm font-semibold text-green-600">${payout.sellerEarning.toFixed(2)}</td>
                                    <td className="p-4 text-sm">
                                        {payout.releaseDate ? new Date(payout.releaseDate).toLocaleDateString() : 'Pending Delivery'}
                                    </td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${payout.status === 'available' ? 'bg-green-100 text-green-800' :
                                                payout.status === 'on_hold' ? 'bg-yellow-100 text-yellow-800' :
                                                    payout.status === 'pending' ? 'bg-blue-100 text-blue-800' :
                                                        'bg-gray-100 text-gray-800'
                                            }`}>
                                            {payout.status.replace('_', ' ')}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {payouts.length === 0 && (
                                <tr>
                                    <td colSpan="7" className="p-8 text-center text-gray-500">No payout records found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default PayoutHistory;
