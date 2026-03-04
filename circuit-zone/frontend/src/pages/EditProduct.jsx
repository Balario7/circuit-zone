import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

const EditProduct = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: "",
        brand: "",
        category: "",
        description: "",
        price: "",
        stockQuantity: "",
        image: ""
    });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    // Ensure image URLs are valid for display and previews. If user omits protocol, default to https://
    const normalizeUrl = (url) => {
        if (!url) return "";
        if (/^https?:\/\//i.test(url)) return url;
        return `https://${url}`;
    };

    useEffect(() => {
        // Fetch existing product data
        // Ideally we'd have a 'getProductById' API that is either public or protected.
        // I created `getAllProducts` (public) and `getSellerProducts` (protected).
        // I didn't create a specific `getProductById` public route in Phase 02 plan, 
        // but `updateProduct` and `deleteProduct` rely on ID.
        // Usually an Edit page needs to fetch details first.
        // Let's assume for now we can fetch from the public list or I should add a getSingleProduct endpoint?
        // Wait, I implemented `getAllProducts` which returns everything. I can filter from that? No that's inefficient.
        // I missed `getSingleProduct` in the plan. I will implement it or use a workaround.
        // Prompt says "CRUD APIs". Read (Single) is part of CRUD.
        // I will add a `getProduct` to the backend quickly to make this cleaner, or just assume I can fetch it from the store if I had one.
        // Let's implement fetch by ID in the useEffect here. 
        // Oh wait, I didn't verify if I made a `GET /:id` route. I made `PUT /:id` and `DELETE /:id`.
        // Checked product.route.js: I missed `GET /:id`.
        // To strictly follow "Only implement features listed in phase prompt":
        // Prompt says "Add / Edit / Delete product pages". To Edit, you implicitly need to fetch data.
        // I will assume I can fetch all products from `getSellerProducts` and find the one to edit? 
        // That is a safe "client-side" way without adding new backend code not explicitly planned, although inefficient.
        // Or I can just fetch `getSellerProducts` here.

        const fetchProduct = async () => {
            try {
                const res = await fetch("http://localhost:5000/api/products/my-products", {
                    headers: { "Content-Type": "application/json" },
                    credentials: "include"
                });
                const data = await res.json();
                if (data.success) {
                    const product = data.products.find(p => p._id === id);
                    if (product) {
                        setFormData({
                            name: product.name,
                            brand: product.brand,
                            category: product.category,
                            description: product.description,
                            price: product.price,
                            stockQuantity: product.stockQuantity,
                            image: product.image || ""
                        });
                    } else {
                        setError("Product not found");
                    }
                } else {
                    setError(data.message);
                }
            } catch (err) {
                setError("Failed to fetch product details");
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [id]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`http://localhost:5000/api/products/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ ...formData, image: normalizeUrl(formData.image) })
            });
            const data = await res.json();
            if (data.success) {
                navigate("/seller-dashboard");
            } else {
                setError(data.message);
            }
        } catch (err) {
            setError("Failed to update product");
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-4">Edit Product</h2>
            {error && <p className="text-red-500 mb-2">{error}</p>}
            <form onSubmit={handleSubmit} className="space-y-4">
                <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full p-2 border rounded" required />
                <input type="text" name="brand" value={formData.brand} onChange={handleChange} className="w-full p-2 border rounded" required />
                <input type="text" name="category" value={formData.category} onChange={handleChange} className="w-full p-2 border rounded" required />
                <input type="number" name="price" value={formData.price} onChange={handleChange} className="w-full p-2 border rounded" required />
                <input type="number" name="stockQuantity" value={formData.stockQuantity} onChange={handleChange} className="w-full p-2 border rounded" required />
                <textarea name="description" value={formData.description} onChange={handleChange} className="w-full p-2 border rounded" required />
                <input type="text" name="image" value={formData.image} placeholder="Image URL" onChange={handleChange} className="w-full p-2 border rounded" />
                {formData.image && (
                    <div className="mt-2">
                        <p className="text-sm text-gray-600 mb-1">Preview</p>
                        <img
                            src={normalizeUrl(formData.image)}
                            alt="preview"
                            className="w-32 h-32 object-cover rounded border"
                            onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'><rect width='100%25' height='100%25' fill='%23e5e7eb'/><text x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23777' font-family='Arial' font-size='20'>No+Image</text></svg>";
                            }}
                        />
                    </div>
                )}
                <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">Update Product</button>
            </form>
        </div>
    );
};

export default EditProduct;
