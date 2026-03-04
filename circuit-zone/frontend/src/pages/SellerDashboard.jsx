import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard";

const SellerDashboard = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchMyProducts = async () => {
            try {
                // Assuming we have a way to make authenticated requests. 
                // Since I haven't implemented a robust API client wrapper yet, I'll use fetch with credentials include.
                // In a real app setup I might use axios or a custom hook. 
                const res = await fetch("http://localhost:5000/api/products/my-products", {
                    method: "GET",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include" // Important for cookies
                });
                const data = await res.json();
                if (data.success) {
                    setProducts(data.products);
                } else {
                    setError(data.message);
                }
            } catch (err) {
                setError("Failed to fetch products");
            } finally {
                setLoading(false);
            }
        };

        fetchMyProducts();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this product?")) return;

        try {
            const res = await fetch(`http://localhost:5000/api/products/${id}`, {
                method: "DELETE",
                credentials: "include"
            });
            const data = await res.json();
            if (data.success) {
                setProducts(products.filter(p => p._id !== id));
            } else {
                alert(data.message);
            }
        } catch (err) {
            alert("Failed to delete product");
        }
    };

    if (loading) return <div className="p-4">Loading dashboard...</div>;
    if (error) return <div className="p-4 text-red-500">Error: {error}</div>;

    return (
        <div className="container mx-auto p-4">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Seller Dashboard</h1>
                <div className="flex gap-4">
                    <Link to="/earnings" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                        View Earnings
                    </Link>
                    <Link to="/add-product" className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                        + Add New Product
                    </Link>
                </div>
            </div>

            {products.length === 0 ? (
                <p>No products found. Start by adding one!</p>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {products.map(product => (
                        <ProductCard
                            key={product._id}
                            product={product}
                            showSellerControls={true}
                            onDelete={handleDelete}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default SellerDashboard;
