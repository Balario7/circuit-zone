import mongoose from "mongoose";

const commissionSchema = new mongoose.Schema({
    percentage: {
        type: Number,
        required: true,
        default: 10, // Default 10%
        min: 0,
        max: 100
    },
    paymentGatewayFee: {
        type: Number,
        required: true,
        default: 2, // Default 2%
        min: 0,
        max: 100
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }
}, { timestamps: true });

export const Commission = mongoose.model("Commission", commissionSchema);
