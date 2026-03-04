import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },
    name: {
        type: String,
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    price: {
        type: Number,
        required: true
    },
    image: {
        type: String,
        default: ""
    }
});

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    items: [orderItemSchema],
    totalAmount: {
        type: Number,
        required: true
    },
    shippingAddress: {
        street: { type: String, required: true },
        city: { type: String, required: true },
        zip: { type: String, required: true },
        country: { type: String, required: true }
    },
    paymentStatus: {
        type: String,
        enum: ['PENDING', 'SUCCESS', 'FAILED'],
        default: 'PENDING'
    },
    status: {
        type: String, // Order Status
        enum: ['PENDING_PAYMENT', 'CONFIRMED', 'CANCELLED', 'RETURN_REQUESTED', 'RETURNED'],
        default: 'PENDING_PAYMENT'
    },
    invoiceNumber: {
        type: String
    },
    invoiceDate: {
        type: Date
    }
}, { timestamps: true });

export const Order = mongoose.model("Order", orderSchema);
