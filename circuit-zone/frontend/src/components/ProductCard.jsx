import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const ProductCard = ({ product, showSellerControls, onDelete }) => {
    const { addToCart } = useCart();
    const { user } = useAuth();

    const handleAddToCart = async () => {
        if (!user) {
            alert("Please login to add to cart");
            return;
        }
        const result = await addToCart(product._id, 1);
        if (result && !result.success) {
            alert(result.message || "Failed to add to cart");
        }
    };

    return (
        <div className="product-card border p-4 rounded shadow-md hover:shadow-lg transition flex flex-col h-full">
            {product.image ? (
                <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-48 object-cover mb-2 rounded"
                    onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'><rect width='100%25' height='100%25' fill='%23e5e7eb'/><text x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23777' font-family='Arial' font-size='20'>No+Image</text></svg>";
                    }}
                />
            ) : (
                <div className="w-full h-48 bg-gray-200 mb-2 rounded flex items-center justify-center text-gray-500">No Image</div>
            )}
            <h3 className="text-xl font-bold">{product.name}</h3>
            <p className="text-gray-600">{product.brand} | {product.category}</p>
            <p className="text-lg font-semibold mt-2">${product.price}</p>
            <p className={`text-sm ${product.stockQuantity > 0 ? "text-green-600" : "text-red-600"}`}>
                {product.stockQuantity > 0 ? `In Stock (${product.stockQuantity})` : "Out of Stock"}
            </p>

            <div className="mt-auto pt-4">
                {showSellerControls ? (
                    <div className="flex gap-2">
                        <Link to={`/edit-product/${product._id}`} className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600">
                            Edit
                        </Link>
                        <button onClick={() => onDelete(product._id)} className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600">
                            Delete
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={handleAddToCart}
                        disabled={product.stockQuantity <= 0}
                        className="w-full bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                        {product.stockQuantity > 0 ? "Add to Cart" : "Sold Out"}
                    </button>
                )}
            </div>
        </div>
    );
};

export default ProductCard;
