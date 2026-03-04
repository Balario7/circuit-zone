import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
    seller: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    name: {
        type: String,
        required: true
    },
    brand: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    stockQuantity: {
        type: Number,
        required: true,
        min: 0
    },
    image: {
        type: String, // URL to image, optional for now but good to have schema ready
        default: ""
    }
}, { timestamps: true });

productSchema.index({ name: "text", brand: "text", category: "text", description: "text" });

export const Product = mongoose.model("Product", productSchema);
