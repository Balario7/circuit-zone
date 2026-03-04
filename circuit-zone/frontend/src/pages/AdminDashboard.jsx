import { useState, useEffect } from "react";
import axios from "axios";
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    BarChart, Bar, Cell
} from 'recharts';

const AdminDashboard = () => {
    const [overview, setOverview] = useState(null);
    const [stats, setStats] = useState([]);
    const [topSellers, setTopSellers] = useState([]);
    const [topProducts, setTopProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const API_BASE = "http://localhost:5000/api/admin";

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [overviewRes, statsRes, sellersRes, productsRes] = await Promise.all([
                    axios.get(`${API_BASE}/overview`),
                    axios.get(`${API_BASE}/stats`),
                    axios.get(`${API_BASE}/top-sellers`),
                    axios.get(`${API_BASE}/top-products`)
                ]);

                if (overviewRes.data.success) setOverview(overviewRes.data.data);
                if (statsRes.data.success) setStats(statsRes.data.data);
                if (sellersRes.data.success) setTopSellers(sellersRes.data.data);
                if (productsRes.data.success) setTopProducts(productsRes.data.data);
            } catch (error) {
                console.error("Error fetching dashboard data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600"></div>
                <span className="ml-4 text-xl font-semibold text-gray-700">Analytics loading...</span>
            </div>
        );
    }

    return (
        <div className="p-8 bg-gray-50 min-h-screen">
            <h1 className="text-3xl font-bold mb-8 text-gray-800">Platform Analytics</h1>

            {/* Metrics Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
                <MetricCard title="Total Revenue" value={`$${overview?.totalRevenue?.toFixed(2)}`} color="bg-blue-600" />
                <MetricCard title="Total Commission" value={`$${overview?.totalCommission?.toFixed(2)}`} color="bg-green-600" />
                <MetricCard title="Total Orders" value={overview?.totalOrders} color="bg-purple-600" />
                <MetricCard title="Total Sellers" value={overview?.totalSellers} color="bg-orange-600" />
                <MetricCard title="Total Products" value={overview?.totalProducts} color="bg-red-600" />
            </div>

            {/* Charts Section */}
            <div className="bg-white p-6 rounded-xl shadow-md mb-8">
                <h2 className="text-xl font-semibold mb-6">Revenue & Orders Trend (Last 30 Days)</h2>
                <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={stats}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="_id" />
                            <YAxis yAxisId="left" />
                            <YAxis yAxisId="right" orientation="right" />
                            <Tooltip />
                            <Legend />
                            <Line yAxisId="left" type="monotone" dataKey="revenue" stroke="#2563eb" name="Revenue ($)" strokeWidth={2} />
                            <Line yAxisId="right" type="monotone" dataKey="orders" stroke="#10b981" name="Orders" strokeWidth={2} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Top Sellers */}
                <div className="bg-white p-6 rounded-xl shadow-md">
                    <h2 className="text-xl font-semibold mb-6">Top Sellers (by Sales)</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-bottom border-gray-200">
                                    <th className="pb-3 text-gray-600">Store</th>
                                    <th className="pb-3 text-gray-600">Sales</th>
                                    <th className="pb-3 text-gray-600">Commission</th>
                                </tr>
                            </thead>
                            <tbody>
                                {topSellers.map((seller) => (
                                    <tr key={seller._id} className="border-bottom border-gray-50 hover:bg-gray-50">
                                        <td className="py-3 font-medium">{seller.storeName}</td>
                                        <td className="py-3">${seller.totalSales?.toFixed(2)}</td>
                                        <td className="py-3 text-green-600 font-semibold">${seller.totalCommission?.toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Top Products */}
                <div className="bg-white p-6 rounded-xl shadow-md">
                    <h2 className="text-xl font-semibold mb-6">Top Selling Products</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-bottom border-gray-200">
                                    <th className="pb-3 text-gray-600">Product</th>
                                    <th className="pb-3 text-gray-600">Sold</th>
                                    <th className="pb-3 text-gray-600">Revenue</th>
                                </tr>
                            </thead>
                            <tbody>
                                {topProducts.map((product) => (
                                    <tr key={product._id} className="border-bottom border-gray-50 hover:bg-gray-50">
                                        <td className="py-3 font-medium">{product.name}</td>
                                        <td className="py-3">{product.totalSold} units</td>
                                        <td className="py-3 text-blue-600 font-semibold">${product.totalRevenue?.toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

const MetricCard = ({ title, value, color }) => (
    <div className={`${color} p-6 rounded-xl shadow-lg text-white`}>
        <p className="text-sm font-medium opacity-80 uppercase tracking-wider">{title}</p>
        <p className="text-2xl font-bold mt-2">{value}</p>
    </div>
);

export default AdminDashboard;
