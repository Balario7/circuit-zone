import { Order } from "../models/order.model.js";
import { Cart } from "../models/cart.model.js";

export const createOrder = async (req, res) => {
    try {
        const userId = req.userId;
        const { shippingAddress } = req.body;

        if (!shippingAddress || !shippingAddress.street || !shippingAddress.city || !shippingAddress.zip || !shippingAddress.country) {
            return res.status(400).json({ message: "Shipping address is incomplete" });
        }

        const cart = await Cart.findOne({ user: userId });
        if (!cart || cart.items.length === 0) {
            return res.status(400).json({ message: "Cart is empty" });
        }

        // Calculate total amount
        const totalAmount = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        const order = new Order({
            user: userId,
            items: cart.items.map(item => ({
                product: item.product,
                name: item.name,
                quantity: item.quantity,
                price: item.price,
                image: item.image
            })),
            totalAmount,
            shippingAddress,
            status: 'PENDING_PAYMENT',
            paymentStatus: 'PENDING'
        });

        await order.save();

        // Clear the cart
        cart.items = [];
        await cart.save();

        res.status(201).json({ message: "Order created successfully", order });

    } catch (error) {
        console.error("Error creating order:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id).populate("user", "name email");
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }
        res.status(200).json(order);
    } catch (error) {
        console.error("Error fetching order:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.userId }).sort({ createdAt: -1 });
        res.status(200).json(orders);
    } catch (error) {
        console.error("Error fetching user orders:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
