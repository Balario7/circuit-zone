import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const EarningsDashboard = () => {
    const [earnings, setEarnings] = useState({ walletBalance: 0, pendingBalance: 0 });
    const [payouts, setPayouts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchEarnings = async () => {
            try {
                const res = await fetch("http://localhost:5000/api/payouts/earnings", {
                    method: "GET",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include"
                });
                const data = await res.json();
                if (data.success) {
                    setEarnings(data.earnings);
                    setPayouts(data.payouts);
                } else {
                    setError(data.message);
                }
            } catch (err) {
                setError("Failed to fetch earnings data");
            } finally {
                setLoading(false);
            }
        };

        fetchEarnings();
    }, []);

    if (loading) return <div className="p-4">Loading earnings...</div>;
    if (error) return <div className="p-4 text-red-500">Error: {error}</div>;

    return (
        <div className="container mx-auto p-4">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Seller Earnings</h1>
                <Link to="/seller-dashboard" className="text-blue-600 hover:underline">
                    Back to Dashboard
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
                    <h2 className="text-gray-500 text-sm font-semibold uppercase">Available Balance</h2>
                    <p className="text-3xl font-bold text-gray-800">${earnings.walletBalance.toFixed(2)}</p>
                    <p className="text-xs text-gray-400 mt-2">Funds available for withdrawal</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-yellow-500">
                    <h2 className="text-gray-500 text-sm font-semibold uppercase">Pending Balance</h2>
                    <p className="text-3xl font-bold text-gray-800">${earnings.pendingBalance.toFixed(2)}</p>
                    <p className="text-xs text-gray-400 mt-2">Held during delivery & return window</p>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                    <h2 className="font-bold text-lg">Recent Payout Records</h2>
                    <Link to="/payout-history" className="text-blue-600 text-sm hover:underline">View All</Link>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-100 text-gray-600 uppercase text-xs">
                                <th className="p-3">Date</th>
                                <th className="p-3">Order ID</th>
                                <th className="p-3">Amount</th>
                                <th className="p-3">Commission</th>
                                <th className="p-3">Net Earning</th>
                                <th className="p-3">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {payouts.slice(0, 5).map((payout) => (
                                <tr key={payout._id} className="border-b hover:bg-gray-50 transition-colors">
                                    <td className="p-3 text-sm">{new Date(payout.createdAt).toLocaleDateString()}</td>
                                    <td className="p-3 text-sm font-mono">{payout.order?.invoiceNumber || payout.order?._id.slice(-8)}</td>
                                    <td className="p-3 text-sm">${payout.orderAmount.toFixed(2)}</td>
                                    <td className="p-3 text-sm text-red-500">-${(payout.commissionAmount + payout.gatewayFeeAmount).toFixed(2)}</td>
                                    <td className="p-3 text-sm font-semibold text-green-600">${payout.sellerEarning.toFixed(2)}</td>
                                    <td className="p-3">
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
                                    <td colSpan="6" className="p-8 text-center text-gray-500">No payout records found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default EarningsDashboard;
