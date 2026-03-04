import { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard";
import toast from "react-hot-toast";

const ProductList = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const res = await fetch("http://localhost:5000/api/products");
                const data = await res.json();
                if (data.success) {
                    setProducts(data.products);
                } else {
                    setError(data.message);
                    toast.error(data.message);
                }
            } catch (err) {
                console.error("Products fetch error:", err);
                setError(`Failed to fetch products: ${err.message}`);
                toast.error("Failed to load products. Please check your connection.");
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    if (loading) {
        return (
            <div className="container mx-auto p-4 flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                <span className="ml-3 text-lg text-gray-600">Loading products...</span>
            </div>
        );
    }

    if (error) return <div className="p-4 text-center text-red-500 font-semibold mt-10">Error: {error}</div>;

    return (
        <div className="container mx-auto p-4">
            <h1 className="text-3xl font-bold mb-6">Marketplace</h1>

            {products.length === 0 ? (
                <p>No products available yet.</p>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {products.map(product => (
                        <ProductCard
                            key={product._id}
                            product={product}
                            showSellerControls={false}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default ProductList;
