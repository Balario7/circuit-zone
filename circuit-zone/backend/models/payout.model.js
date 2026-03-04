import mongoose from "mongoose";

const payoutSchema = new mongoose.Schema({
    seller: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Order",
        required: true
    },
    orderAmount: {
        type: Number,
        required: true
    },
    commissionAmount: {
        type: Number,
        required: true
    },
    gatewayFeeAmount: {
        type: Number,
        required: true
    },
    sellerEarning: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ["pending", "on_hold", "available", "paid"],
        default: "pending"
    },
    releaseDate: {
        type: Date
    },
    payoutDate: {
        type: Date
    }
}, { timestamps: true });

export const Payout = mongoose.model("Payout", payoutSchema);
