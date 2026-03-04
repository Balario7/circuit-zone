import mongoose from "mongoose";
import { User } from "./models/user.model.js";
import { Product } from "./models/product.model.js";
import { Cart } from "./models/cart.model.js";
import { addToCart, removeFromCart, updateCartItem, getCart } from "./controllers/cart.controller.js";
import dotenv from "dotenv";

dotenv.config();

const mockRes = () => {
    const res = {};
    res.status = (code) => {
        res.statusCode = code;
        return res;
    };
    res.json = (data) => {
        res.data = data;
        return res;
    };
    return res;
};

const runVerification = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to DB");

        // 1. Setup
        let user = await User.findOne({ email: "test_cart_user@example.com" });
        if (!user) {
            user = await User.create({
                name: "Test Cart User",
                email: "test_cart_user@example.com",
                password: "password123",
                role: "customer"
            });
        }

        let seller = await User.findOne({ email: "test_seller_cart@example.com" });
        if (!seller) {
            seller = await User.create({
                name: "Test Seller Cart",
                email: "test_seller_cart@example.com",
                password: "password123",
                role: "seller"
            });
        }

        await Product.deleteMany({ name: "Test Cart Product" });
        const product = await Product.create({
            name: "Test Cart Product",
            brand: "TestBrand",
            category: "TestCat",
            description: "Desc",
            price: 100,
            stockQuantity: 10,
            seller: seller._id
        });

        await Cart.deleteMany({ user: user._id });

        console.log("Setup User and Product (Stock: 10)");

        // 2. Test addToCart
        console.log("\n--- Testing addToCart ---");
        let req = { userId: user._id.toString(), user: user, body: { productId: product._id.toString(), quantity: 2 } };
        let res = mockRes();
        await addToCart(req, res);

        if (res.statusCode !== 200) console.error("addToCart Failed", res.data);
        else console.log("addToCart OK");

        const pAfterAdd = await Product.findById(product._id);
        console.log(`Stock after add (Expected 8): ${pAfterAdd.stockQuantity}`);
        if (pAfterAdd.stockQuantity !== 8) throw new Error("Stock not decremented");

        const cartAfterAdd = await Cart.findOne({ user: user._id });
        if (cartAfterAdd.items.length !== 1) throw new Error("Item not added to cart");
        console.log("Cart Item Reserved Until:", cartAfterAdd.items[0].reservedUntil);

        // 3. Test updateCartItem (Increase quantity)
        console.log("\n--- Testing updateCartItem (Increase by 3 -> Total 5) ---");
        req = { userId: user._id.toString(), user: user, params: { productId: product._id.toString() }, body: { quantity: 5 } };
        res = mockRes();
        await updateCartItem(req, res);

        if (res.statusCode !== 200) console.error("updateCartItem Failed", res.data);
        else console.log("updateCartItem OK");

        const pAfterUpdate = await Product.findById(product._id);
        console.log(`Stock after update (Expected 5): ${pAfterUpdate.stockQuantity}`);
        if (pAfterUpdate.stockQuantity !== 5) throw new Error("Stock not adjusted correctly");

        // 4. Test removeFromCart
        console.log("\n--- Testing removeFromCart ---");
        req = { userId: user._id.toString(), user: user, params: { productId: product._id.toString() } };
        res = mockRes();
        await removeFromCart(req, res);

        if (res.statusCode !== 200) console.error("removeFromCart Failed", res.data);
        else console.log("removeFromCart OK");

        const pAfterRemove = await Product.findById(product._id);
        console.log(`Stock after remove (Expected 10): ${pAfterRemove.stockQuantity}`);
        if (pAfterRemove.stockQuantity !== 10) throw new Error("Stock not restored");

        // 5. Test Background Cleanup Logic
        console.log("\n--- Testing Background Cleanup ---");
        // Add item again
        req = { userId: user._id.toString(), user: user, body: { productId: product._id.toString(), quantity: 2 } };
        res = mockRes();
        await addToCart(req, res);

        // Manually expire it
        await Cart.updateOne(
            { user: user._id, "items.product": product._id },
            { $set: { "items.$.reservedUntil": new Date(Date.now() - 10000) } }
        );
        console.log("Manually expired cart item");

        // Run cleanup logic (copied from server.js for test)
        const now = new Date();
        const carts = await Cart.find({ "items.reservedUntil": { $lt: now } });
        for (const c of carts) {
            const expiredItems = c.items.filter(item => item.reservedUntil < now);
            for (const item of expiredItems) {
                const p = await Product.findById(item.product);
                if (p) {
                    p.stockQuantity += item.quantity;
                    await p.save();
                    console.log(`Restored ${item.quantity} stock`);
                }
            }
            c.items = c.items.filter(item => item.reservedUntil >= now);
            await c.save();
        }

        const pAfterCleanup = await Product.findById(product._id);
        console.log(`Stock after cleanup (Expected 10): ${pAfterCleanup.stockQuantity}`);
        if (pAfterCleanup.stockQuantity !== 10) throw new Error("Cleanup did not restore stock");

        const cAfterCleanup = await Cart.findOne({ user: user._id });
        if (cAfterCleanup.items.length !== 0) throw new Error("Cleanup did not remove item");

        console.log("\n--- ALL TESTS PASSED ---");

    } catch (error) {
        console.error("Verification Error:", error);
    } finally {
        await mongoose.disconnect();
    }
};

runVerification();
