import { useState, useEffect } from "react";
import axios from "axios";

const CommissionSettings = () => {
    const [settings, setSettings] = useState({
        percentage: 10,
        paymentGatewayFee: 2
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ text: "", type: "" });

    const API_BASE = "http://localhost:5000/api/admin/commission";

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const response = await axios.get(API_BASE);
                if (response.data.success) {
                    setSettings({
                        percentage: response.data.data.percentage,
                        paymentGatewayFee: response.data.data.paymentGatewayFee
                    });
                }
            } catch (error) {
                console.error("Error fetching settings:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchSettings();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage({ text: "", type: "" });
        try {
            const response = await axios.put(API_BASE, settings);
            if (response.data.success) {
                setMessage({ text: "Settings updated successfully!", type: "success" });
            }
        } catch (error) {
            console.error("Error saving settings:", error);
            setMessage({ text: "Failed to update settings.", type: "error" });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading settings...</div>;

    return (
        <div className="p-8 bg-gray-50 min-h-screen">
            <h1 className="text-3xl font-bold mb-8 text-gray-800">Platform Settings</h1>

            <div className="max-w-2xl bg-white p-8 rounded-xl shadow-md border border-gray-100">
                <h2 className="text-xl font-semibold mb-6 text-gray-700">Commission & Fees Configuration</h2>

                {message.text && (
                    <div className={`p-4 mb-6 rounded-lg ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {message.text}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                            Global Commission Percentage (%)
                        </label>
                        <div className="relative">
                            <input
                                type="number"
                                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all outline-none"
                                value={settings.percentage}
                                onChange={(e) => setSettings({ ...settings, percentage: parseFloat(e.target.value) })}
                                min="0" max="100" step="0.1" required
                            />
                            <span className="absolute right-4 top-4 text-gray-400">%</span>
                        </div>
                        <p className="mt-2 text-xs text-gray-500">
                            The percentage of each sale that the platform keeps as commission.
                        </p>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                            Payment Gateway Fee (%)
                        </label>
                        <div className="relative">
                            <input
                                type="number"
                                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all outline-none"
                                value={settings.paymentGatewayFee}
                                onChange={(e) => setSettings({ ...settings, paymentGatewayFee: parseFloat(e.target.value) })}
                                min="0" max="100" step="0.1" required
                            />
                            <span className="absolute right-4 top-4 text-gray-400">%</span>
                        </div>
                        <p className="mt-2 text-xs text-gray-500">
                            The external fee charged by the mock payment gateway.
                        </p>
                    </div>

                    <button
                        type="submit"
                        disabled={saving}
                        className={`w-full p-4 bg-blue-600 text-white font-bold rounded-lg shadow-lg hover:bg-blue-700 active:transform active:scale-95 transition-all
                            ${saving ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        {saving ? 'Saving...' : 'Update Global Settings'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CommissionSettings;
