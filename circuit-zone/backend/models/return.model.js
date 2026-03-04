import mongoose from "mongoose";

const returnRequestSchema = new mongoose.Schema({
    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Order",
        required: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    items: [{
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true
        },
        quantity: {
            type: Number,
            required: true
        },
        price: {
            type: Number,
            required: true
        }
    }],
    reason: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['PENDING', 'APPROVED', 'REJECTED', 'PICKED_UP', 'IN_TRANSIT', 'RECEIVED', 'REFUNDED'],
        default: 'PENDING'
    },
    refundAmount: {
        type: Number,
        required: true
    },
    trackingNumber: {
        type: String,
        unique: true,
        sparse: true
    },
    returnAddress: {
        street: String,
        city: String,
        zip: String,
        country: String
    }
}, { timestamps: true });

// Generate random tracking number if approved
returnRequestSchema.pre('save', function (next) {
    if (this.status === 'APPROVED' && !this.trackingNumber) {
        this.trackingNumber = 'RET' + Math.random().toString(36).substring(2, 11).toUpperCase();
    }
    next();
});

export const ReturnRequest = mongoose.model("ReturnRequest", returnRequestSchema);
