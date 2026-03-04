
// Native fetch used

// If node-fetch is not installed, we can try native fetch or use http. 
// Let's assume native fetch or use a simple http request helper. 
// Actually I'll use 'http' module to be safe and dependency-free, or just trust native fetch if node version is recent. 
// User has node_modules, checking package.json... no axios/node-fetch. 
// Let's use native fetch, if it fails I'll switch to http.

const BASE_URL = "http://localhost:5000/api/auth";

const uniqueId = Date.now();
const user = {
    name: `Test User ${uniqueId}`,
    email: `test${uniqueId}@example.com`,
    password: "password123",
    role: "customer"
};

let cookie = "";

async function run() {
    try {
        // 1. Register
        console.log("1. Registering user...");
        const regRes = await fetch(`${BASE_URL}/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(user)
        });
        const regData = await regRes.json();
        console.log("Register Response:", regRes.status, regData);
        if (!regRes.ok) throw new Error("Registration failed");

        // 2. Login
        console.log("\n2. Logging in...");
        const loginRes = await fetch(`${BASE_URL}/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: user.email, password: user.password })
        });
        const loginData = await loginRes.json();
        console.log("Login Response:", loginRes.status, loginData);
        if (!loginRes.ok) throw new Error("Login failed");

        // Extract cookie
        const setCookie = loginRes.headers.get("set-cookie");
        if (setCookie) {
            cookie = setCookie.split(";")[0];
            console.log("Cookie received:", cookie);
        } else {
            console.warn("No cookie received!");
        }

        // 3. Verify Auth (Protected Route)
        console.log("\n3. Verifying Protected Route (/check-auth)...");
        const checkRes = await fetch(`${BASE_URL}/check-auth`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Cookie": cookie
            }
        });
        const checkData = await checkRes.json();
        console.log("Check Auth Response:", checkRes.status, checkData);
        if (!checkRes.ok) throw new Error("Protected route verification failed");

        console.log("\n✅ Auth Flow Verification SUCCESS!");

    } catch (error) {
        console.error("\n❌ Verification Failed:", error.message);
        process.exit(1);
    }
}

run();
