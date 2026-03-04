import { useState } from "react";
import { useNavigate } from "react-router-dom";

const AddProduct = () => {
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

    // Ensure image URLs are valid for display and previews. If user omits protocol, default to https://
    const normalizeUrl = (url) => {
        if (!url) return "";
        if (/^https?:\/\//i.test(url)) return url;
        return `https://${url}`;
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch("http://localhost:5000/api/products", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include", // Send cookies
                body: JSON.stringify({ ...formData, image: normalizeUrl(formData.image) })
            });
            const data = await res.json();
            if (data.success) {
                navigate("/seller-dashboard");
            } else {
                setError(data.message);
            }
        } catch (err) {
            setError("Failed to create product");
        }
    };

    return (
        <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-4">Add New Product</h2>
            {error && <p className="text-red-500 mb-2">{error}</p>}
            <form onSubmit={handleSubmit} className="space-y-4">
                <input type="text" name="name" placeholder="Product Name" onChange={handleChange} className="w-full p-2 border rounded" required />
                <input type="text" name="brand" placeholder="Brand" onChange={handleChange} className="w-full p-2 border rounded" required />
                <input type="text" name="category" placeholder="Category" onChange={handleChange} className="w-full p-2 border rounded" required />
                <input type="number" name="price" placeholder="Price" onChange={handleChange} className="w-full p-2 border rounded" required />
                <input type="number" name="stockQuantity" placeholder="Stock Quantity" onChange={handleChange} className="w-full p-2 border rounded" required />
                <textarea name="description" placeholder="Description" onChange={handleChange} className="w-full p-2 border rounded" required />
                <input type="text" name="image" value={formData.image} placeholder="Image URL (optional)" onChange={handleChange} className="w-full p-2 border rounded" />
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
                <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">Create Product</button>
            </form>
        </div>
    );
};

export default AddProduct;
