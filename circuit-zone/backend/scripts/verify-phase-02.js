
const BASE_URL = "http://localhost:5000/api";
const uniqueId = Date.now();
const user = {
    name: `Seller ${uniqueId}`,
    email: `seller${uniqueId}@example.com`,
    password: "password123",
    role: "customer" // Intentionally customer initially
};
const product = {
    name: "Gaming Laptop",
    brand: "Alienware",
    category: "Electronics",
    description: "High performance gaming laptop",
    price: 1500,
    stockQuantity: 10,
    image: "http://example.com/laptop.jpg"
};

let cookie = "";
let productId = "";

async function run() {
    try {
        console.log("=== Phase 02 Verification ===\n");

        // 1. Register User
        console.log("1. Registering new user...");
        const regRes = await fetch(`${BASE_URL}/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...user, role: "customer" })
        });
        const regData = await regRes.json();
        if (!regRes.ok) throw new Error("User Registration failed: " + regData.message);
        console.log("✅ User Registered");

        // 2. Login User
        console.log("\n2. Logging in...");
        const loginRes = await fetch(`${BASE_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: user.email, password: user.password })
        });
        const loginData = await loginRes.json();
        if (!loginRes.ok) throw new Error("Login failed: " + loginData.message);

        const setCookie = loginRes.headers.get("set-cookie");
        if (setCookie) cookie = setCookie.split(";")[0];
        console.log("✅ Logged in. Role:", loginData.user.role);

        // 3. Register as Seller
        console.log("\n3. Onboarding as Seller...");
        const sellerRes = await fetch(`${BASE_URL}/seller/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Cookie": cookie
            },
            body: JSON.stringify({
                storeName: `Tech Store ${uniqueId}`,
                description: "Best tech stuff"
            })
        });
        const sellerData = await sellerRes.json();
        if (!sellerRes.ok) throw new Error("Seller Registration failed: " + sellerData.message);
        console.log("✅ Seller Registered:", sellerData.seller.storeName);

        // Note: Our backend controller automatically upgraded the user role to 'seller' in `registerSeller`.
        // However, the JWT token in `cookie` still has `role: customer` payload because it was issued BEFORE upgrade.
        // We need to re-login to refreshing the token to get the new 'seller' role claim if our middleware checks token payload.
        // Let's check middleware: `req.userRole = decoded.role`.
        // So yes, we absolutely need to re-login to get a new token with "seller" role.

        console.log("\n3b. Re-logging in to refresh token role...");
        const reLoginRes = await fetch(`${BASE_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: user.email, password: user.password })
        });
        const reLoginData = await reLoginRes.json();
        if (!reLoginRes.ok) throw new Error("Re-Login failed");

        const setCookie2 = reLoginRes.headers.get("set-cookie");
        if (setCookie2) cookie = setCookie2.split(";")[0];
        console.log("✅ Re-Logged in. New Role:", reLoginData.user.role);

        if (reLoginData.user.role !== "seller") throw new Error("Role update failed, still customer");


        // 4. Create Product
        console.log("\n4. Creating Product...");
        const prodRes = await fetch(`${BASE_URL}/products`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Cookie": cookie
            },
            body: JSON.stringify(product)
        });
        const prodData = await prodRes.json();
        if (!prodRes.ok) throw new Error("Create Product failed: " + prodData.message);
        productId = prodData.product._id;
        console.log("✅ Product Created:", prodData.product.name, `ID: ${productId}`);

        // 5. Get My Products
        console.log("\n5. Fetching Seller Products...");
        const myProdRes = await fetch(`${BASE_URL}/products/my-products`, {
            headers: { "Cookie": cookie }
        });
        const myProdData = await myProdRes.json();
        if (!myProdRes.ok) throw new Error("Get My Products failed");
        console.log(`✅ Fetched ${myProdData.products.length} products`);

        // 6. Get Public Products
        console.log("\n6. Fetching Public Products...");
        const publicRes = await fetch(`${BASE_URL}/products`);
        const publicData = await publicRes.json();
        if (!publicRes.ok) throw new Error("Get Public Products failed");
        console.log(`✅ Fetched ${publicData.products.length} public products`);

        // 7. Update Product
        console.log("\n7. Updating Product...");
        const updateRes = await fetch(`${BASE_URL}/products/${productId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Cookie": cookie
            },
            body: JSON.stringify({ price: 1600 })
        });
        const updateData = await updateRes.json();
        if (!updateRes.ok) throw new Error("Update Product failed: " + updateData.message);
        console.log("✅ Product Updated. New Price:", updateData.product.price);

        // 8. Delete Product
        console.log("\n8. Deleting Product...");
        const delRes = await fetch(`${BASE_URL}/products/${productId}`, {
            method: "DELETE",
            headers: { "Cookie": cookie }
        });
        if (!delRes.ok) throw new Error("Delete Product failed");
        console.log("✅ Product Deleted");

        console.log("\n🎉 Phase 02 Verification SUCCESS!");

    } catch (error) {
        console.error("\n❌ Verification Failed:", error.message);
        process.exit(1);
    }
}

run();
