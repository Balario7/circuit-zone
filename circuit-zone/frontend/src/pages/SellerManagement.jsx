import { useState, useEffect } from "react";
import axios from "axios";

const SellerManagement = () => {
    const [sellers, setSellers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("");

    const API_BASE = "http://localhost:5000/api/admin/sellers";

    const fetchSellers = async (status = "") => {
        setLoading(true);
        try {
            const response = await axios.get(`${API_BASE}${status ? `?status=${status}` : ""}`);
            if (response.data.success) {
                setSellers(response.data.data);
            }
        } catch (error) {
            console.error("Error fetching sellers:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSellers(filter);
    }, [filter]);

    const handleStatusUpdate = async (sellerId, newStatus) => {
        try {
            const response = await axios.patch(`${API_BASE}/${sellerId}/status`, { status: newStatus });
            if (response.data.success) {
                setSellers(sellers.map(s => s._id === sellerId ? { ...s, approvalStatus: newStatus } : s));
                alert(`Seller status updated to ${newStatus}`);
            }
        } catch (error) {
            console.error("Error updating seller status:", error);
            alert("Failed to update status");
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "approved": return "bg-green-100 text-green-800";
            case "pending": return "bg-yellow-100 text-yellow-800";
            case "suspended": return "bg-red-100 text-red-800";
            case "rejected": return "bg-gray-100 text-gray-800";
            default: return "bg-gray-100 text-gray-800";
        }
    };

    return (
        <div className="p-8 bg-gray-50 min-h-screen">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Seller Management</h1>
                <select
                    className="p-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                >
                    <option value="">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="suspended">Suspended</option>
                    <option value="rejected">Rejected</option>
                </select>
            </div>

            <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-100 border-b border-gray-200">
                        <tr>
                            <th className="px-6 py-4 text-gray-600 font-semibold uppercase text-xs">Store Name</th>
                            <th className="px-6 py-4 text-gray-600 font-semibold uppercase text-xs">Seller Details</th>
                            <th className="px-6 py-4 text-gray-600 font-semibold uppercase text-xs">Status</th>
                            <th className="px-6 py-4 text-gray-600 font-semibold uppercase text-xs">Balances</th>
                            <th className="px-6 py-4 text-gray-600 font-semibold uppercase text-xs">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {loading ? (
                            <tr><td colSpan="5" className="px-6 py-8 text-center text-gray-500">Loading sellers...</td></tr>
                        ) : sellers.length === 0 ? (
                            <tr><td colSpan="5" className="px-6 py-8 text-center text-gray-500">No sellers found.</td></tr>
                        ) : (
                            sellers.map((seller) => (
                                <tr key={seller._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <p className="font-bold text-gray-800">{seller.storeName}</p>
                                        <p className="text-sm text-gray-500 truncate max-w-xs">{seller.description}</p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <p className="text-sm font-medium">{seller.user?.name}</p>
                                        <p className="text-xs text-gray-400">{seller.user?.email}</p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusColor(seller.approvalStatus)}`}>
                                            {seller.approvalStatus.toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <p className="text-xs">Wallet: <span className="font-bold text-green-600">${seller.walletBalance?.toFixed(2)}</span></p>
                                        <p className="text-xs">Pending: <span className="font-bold text-yellow-600">${seller.pendingBalance?.toFixed(2)}</span></p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-2">
                                            {seller.approvalStatus === "pending" && (
                                                <>
                                                    <button
                                                        onClick={() => handleStatusUpdate(seller._id, "approved")}
                                                        className="bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700 transition-colors"
                                                    >
                                                        Approve
                                                    </button>
                                                    <button
                                                        onClick={() => handleStatusUpdate(seller._id, "rejected")}
                                                        className="bg-gray-500 text-white px-3 py-1 rounded text-xs hover:bg-gray-600 transition-colors"
                                                    >
                                                        Reject
                                                    </button>
                                                </>
                                            )}
                                            {seller.approvalStatus === "approved" && (
                                                <button
                                                    onClick={() => handleStatusUpdate(seller._id, "suspended")}
                                                    className="bg-red-600 text-white px-3 py-1 rounded text-xs hover:bg-red-700 transition-colors"
                                                >
                                                    Suspend
                                                </button>
                                            )}
                                            {seller.approvalStatus === "suspended" && (
                                                <button
                                                    onClick={() => handleStatusUpdate(seller._id, "approved")}
                                                    className="bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700 transition-colors"
                                                >
                                                    Reactivate
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default SellerManagement;
