import { Product } from "../models/product.model.js";

export const createProduct = async (req, res) => {
    try {
        const { name, brand, category, description, price, stockQuantity, image } = req.body;

        if (!name || !brand || !category || !description || !price || stockQuantity === undefined) {
            return res.status(400).json({ success: false, message: "All fields are required" });
        }

        const newProduct = new Product({
            seller: req.userId, // From verifyToken
            name,
            brand,
            category,
            description,
            price,
            stockQuantity,
            image
        });

        await newProduct.save();
        res.status(201).json({ success: true, message: "Product created successfully", product: newProduct });

    } catch (error) {
        console.error("Error in createProduct:", error.message);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

export const getSellerProducts = async (req, res) => {
    try {
        const products = await Product.find({ seller: req.userId });
        res.status(200).json({ success: true, products });
    } catch (error) {
        console.error("Error in getSellerProducts:", error.message);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

export const getAllProducts = async (req, res) => {
    try {
        const products = await Product.find({}).populate("seller", "name email");
        res.status(200).json({ success: true, products });
    } catch (error) {
        console.error("Error in getAllProducts:", error.message);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

export const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }

        // Ensure only the owner can update
        if (product.seller.toString() !== req.userId) {
            return res.status(403).json({ success: false, message: "Not authorized to update this product" });
        }

        const updatedProduct = await Product.findByIdAndUpdate(id, req.body, { new: true });
        res.status(200).json({ success: true, message: "Product updated", product: updatedProduct });

    } catch (error) {
        console.error("Error in updateProduct:", error.message);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

export const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }

        // Ensure only the owner can delete
        if (product.seller.toString() !== req.userId) {
            return res.status(403).json({ success: false, message: "Not authorized to delete this product" });
        }

        await Product.findByIdAndDelete(id);
        res.status(200).json({ success: true, message: "Product deleted" });

    } catch (error) {
        console.error("Error in deleteProduct:", error.message);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};
