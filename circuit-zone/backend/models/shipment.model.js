import mongoose from "mongoose";

const statusHistorySchema = new mongoose.Schema({
    status: {
        type: String,
        required: true
    },
    location: {
        type: String,
        default: ""
    },
    timestamp: {
        type: Date,
        default: Date.now
    },
    note: {
        type: String,
        default: ""
    }
}, { _id: false });

const shipmentSchema = new mongoose.Schema({
    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Order",
        required: true
    },
    trackingNumber: {
        type: String,
        required: true,
        unique: true
    },
    status: {
        type: String,
        enum: [
            'READY_FOR_PICKUP',
            'PICKED_UP',
            'IN_TRANSIT',
            'OUT_FOR_DELIVERY',
            'DELIVERED'
        ],
        default: 'READY_FOR_PICKUP'
    },
    currentLocation: {
        type: String,
        default: "Warehouse - Processing Center"
    },
    estimatedDelivery: {
        type: Date,
        required: true
    },
    deliveredAt: {
        type: Date
    },
    statusHistory: [statusHistorySchema]
}, { timestamps: true });

// Generate tracking number before validation
shipmentSchema.pre('validate', async function () {
    if (this.isNew && !this.trackingNumber) {
        // Generate tracking number: CZ + timestamp + random 4 digits
        const timestamp = Date.now().toString().slice(-8);
        const random = Math.floor(1000 + Math.random() * 9000);
        this.trackingNumber = `CZ${timestamp}${random}`;
    }
});

export const Shipment = mongoose.model("Shipment", shipmentSchema);
