import axios from "axios";

const API_BASE = "http://localhost:5000/api";
const ADMIN_EMAIL = "admin@example.com";
const ADMIN_PASS = "admin123";

const verifyAdminAPIs = async () => {
    console.log("--- Phase 08: Admin API Verification ---");

    try {
        // 1. Login as Admin
        console.log("\n1. Logging in as Admin...");
        const loginRes = await axios.post(`${API_BASE}/auth/login`, {
            email: ADMIN_EMAIL,
            password: ADMIN_PASS
        });

        if (!loginRes.data.success) {
            console.error("FAILED: Admin login failed. Ensure admin user exists.");
            return;
        }
        const cookie = loginRes.headers['set-cookie'];
        const axiosConfig = {
            headers: { Cookie: cookie },
            withCredentials: true
        };
        console.log("SUCCESS: Admin logged in.");

        // 2. Test Platform Overview
        console.log("\n2. Testing Platform Overview...");
        const overviewRes = await axios.get(`${API_BASE}/admin/overview`, axiosConfig);
        if (overviewRes.data.success) {
            console.log("SUCCESS: Overview data retrieved:", overviewRes.data.data);
        } else {
            console.error("FAILED: Could not retrieve overview data.");
        }

        // 3. Test Stats (Charts)
        console.log("\n3. Testing Platform Stats (Charts)...");
        const statsRes = await axios.get(`${API_BASE}/admin/stats`, axiosConfig);
        if (statsRes.data.success) {
            console.log("SUCCESS: Stats data retrieved. Count:", statsRes.data.data.length);
        } else {
            console.error("FAILED: Could not retrieve stats data.");
        }

        // 4. Test Sellers List
        console.log("\n4. Testing Sellers List...");
        const sellersRes = await axios.get(`${API_BASE}/admin/sellers`, axiosConfig);
        if (sellersRes.data.success) {
            console.log("SUCCESS: Sellers list retrieved. Count:", sellersRes.data.data.length);
        } else {
            console.error("FAILED: Could not retrieve sellers list.");
        }

        // 5. Test Commission Settings
        console.log("\n5. Testing Commission Settings...");
        const commRes = await axios.get(`${API_BASE}/admin/commission`, axiosConfig);
        if (commRes.data.success) {
            console.log("SUCCESS: Commission settings retrieved:", commRes.data.data);
        } else {
            console.error("FAILED: Could not retrieve commission settings.");
        }

        console.log("\n--- Verification Complete ---");

    } catch (error) {
        console.error("ERROR during verification:", error.response?.data || error.message);
    }
};

verifyAdminAPIs();
