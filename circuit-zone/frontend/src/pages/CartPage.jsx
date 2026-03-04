import { useCart } from "../context/CartContext";
import { Link } from "react-router-dom";

const CartPage = () => {
    const { cart, removeFromCart, updateCartItem, loading } = useCart();

    if (loading) return <div className="p-8 text-center">Loading cart...</div>;

    if (!cart || cart.items.length === 0) {
        return (
            <div className="p-8 text-center">
                <h2 className="text-2xl font-bold mb-4">Your Cart is Empty</h2>
                <Link to="/" className="text-blue-500 hover:underline">Go Shopping</Link>
            </div>
        );
    }

    const total = cart.items.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    return (
        <div className="container mx-auto p-4">
            <h1 className="text-2xl font-bold mb-6">Shopping Cart</h1>
            <div className="bg-white shadow rounded-lg p-6">
                {cart.items.map((item) => (
                    <div key={item.product} className="flex flex-col md:flex-row items-center justify-between border-b py-4 last:border-b-0">
                        <div className="flex items-center gap-4 w-full md:w-1/2">
                            {item.image && <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded" />}
                            <div>
                                <h3 className="font-semibold text-lg">{item.name}</h3>
                                <p className="text-gray-600">${item.price}</p>
                                <p className="text-xs text-orange-500">Reserved until: {new Date(item.reservedUntil).toLocaleTimeString()}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4 mt-4 md:mt-0">
                            <div className="flex items-center border rounded">
                                <button
                                    onClick={() => updateCartItem(item.product, item.quantity - 1)}
                                    // If quantity is 1, maybe disable or confirm remove? 
                                    // For now, if q=1 and - is clicked, it becomes 0 and updateCartItem sends 0 which API might reject or handle.
                                    // Let's rely on updateCartItem logic or handle 0 => remove explicitly if desired. 
                                    // Implementation plan said updateCartItem handles quantity changes.
                                    // If quantity becomes 0, usually we remove. 
                                    // My backend updateCartItem rejects <= 0.
                                    // So let's handle it:
                                    disabled={item.quantity <= 1}
                                    className="px-3 py-1 hover:bg-gray-100 disabled:opacity-50"
                                >-</button>
                                <span className="px-3">{item.quantity}</span>
                                <button
                                    onClick={() => updateCartItem(item.product, item.quantity + 1)}
                                    className="px-3 py-1 hover:bg-gray-100"
                                >+</button>
                            </div>
                            <p className="font-bold w-20 text-right">${(item.price * item.quantity).toFixed(2)}</p>
                            <button
                                onClick={() => removeFromCart(item.product)}
                                className="text-red-500 hover:text-red-700"
                            >
                                Remove
                            </button>
                        </div>
                    </div>
                ))}

                <div className="mt-8 flex justify-end items-center gap-4">
                    <span className="text-xl font-bold">Total: ${total.toFixed(2)}</span>
                    <Link to="/checkout" className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700">
                        Checkout
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default CartPage;
