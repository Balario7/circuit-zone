import { useState, useEffect } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import axios from "axios";
import ProductCard from "../components/ProductCard";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

const SearchPage = () => {
    const [searchParams] = useSearchParams();
    const query = searchParams.get("q");
    const { user } = useAuth();
    const [results, setResults] = useState({ products: [], sellers: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchResults = async () => {
            if (!query) return;
            try {
                setLoading(true);
                const response = await axios.get(`http://localhost:5000/api/search?q=${query}`, {
                    withCredentials: true
                });
                if (response.data.success) {
                    setResults(response.data.results);
                }
            } catch (error) {
                console.error("Search error:", error);
                toast.error("Failed to fetch search results");
            } finally {
                setLoading(false);
            }
        };

        fetchResults();
    }, [query]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    return (
        <div className="container mx-auto p-4">
            <h1 className="text-2xl font-bold mb-6">Search Results for "{query}"</h1>

            {/* Customer Results */}
            {user?.role === "customer" && (
                <div className="space-y-8">
                    {/* Products Section */}
                    <section>
                        <h2 className="text-xl font-semibold mb-4 border-b pb-2">Products</h2>
                        {results.products.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                {results.products.map(product => (
                                    <ProductCard key={product._id} product={product} />
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-500">No products found.</p>
                        )}
                    </section>

                    {/* Sellers Section */}
                    <section>
                        <h2 className="text-xl font-semibold mb-4 border-b pb-2">Sellers</h2>
                        {results.sellers.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {results.sellers.map(seller => (
                                    <div key={seller._id} className="bg-white p-4 rounded-lg shadow border border-gray-100 flex flex-col justify-between">
                                        <div>
                                            <h3 className="text-lg font-bold text-gray-800">{seller.storeName}</h3>
                                            <p className="text-sm text-gray-600 mt-2 line-clamp-2">{seller.description}</p>
                                        </div>
                                        <div className="mt-4 flex justify-between items-center">
                                            <span className="text-xs font-semibold px-2 py-1 bg-green-100 text-green-800 rounded-full">ACTIVE SELLER</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-500">No sellers found.</p>
                        )}
                    </section>
                </div>
            )}

            {/* Seller Results */}
            {user?.role === "seller" && (
                <section>
                    <h2 className="text-xl font-semibold mb-4 border-b pb-2">My Products</h2>
                    {results.products.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                            {results.products.map(product => (
                                <ProductCard key={product._id} product={product} showSellerControls={true} />
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-500">None of your products matched the search.</p>
                    )}
                </section>
            )}

            {/* Admin Results */}
            {user?.role === "admin" && (
                <section>
                    <h2 className="text-xl font-semibold mb-4 border-b pb-2">Manage Sellers</h2>
                    {results.sellers.length > 0 ? (
                        <div className="overflow-x-auto bg-white rounded-lg shadow">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 uppercase text-xs font-semibold text-gray-600">
                                    <tr>
                                        <th className="px-6 py-3">Store Name</th>
                                        <th className="px-6 py-3">Owner Name</th>
                                        <th className="px-6 py-3">Email</th>
                                        <th className="px-6 py-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {results.sellers.map(seller => (
                                        <tr key={seller._id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 font-medium">{seller.storeName}</td>
                                            <td className="px-6 py-4">{seller.user?.name}</td>
                                            <td className="px-6 py-4">{seller.user?.email}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded-full text-xs font-bold ${seller.approvalStatus === 'approved' ? 'bg-green-100 text-green-700' :
                                                        seller.approvalStatus === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                                                    }`}>
                                                    {seller.approvalStatus.toUpperCase()}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="text-gray-500">No sellers matched the criteria.</p>
                    )}
                </section>
            )}

            {!results.products.length && !results.sellers.length && (
                <div className="text-center py-12">
                    <p className="text-xl text-gray-400 font-medium">No results found for your search.</p>
                </div>
            )}
        </div>
    );
};

export default SearchPage;
