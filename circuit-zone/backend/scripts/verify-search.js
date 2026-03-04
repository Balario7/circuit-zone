const BASE_URL = 'http://localhost:5000/api';

async function verifySearch() {
    console.log('=== Verifying Global Search Bar ===\n');

    const testUser = async (email, password) => {
        let cookies = '';
        // Login
        const loginRes = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const loginData = await loginRes.json();
        if (!loginRes.ok) {
            console.error(`Login failed for ${email}:`, loginData);
            throw new Error(`Login failed for ${email}`);
        }
        const user = loginData.user;
        const setCookie = loginRes.headers.get('set-cookie');
        if (setCookie) cookies = setCookie.split(';')[0];
        console.log(`Logined as ${user.name} (${user.role})`);

        // Search
        const searchRes = await fetch(`${BASE_URL}/search?q=Circuit`, {
            headers: { 'Cookie': cookies }
        });
        const searchData = await searchRes.json();
        console.log(`Search Results for "${user.role}":`);
        console.log(`- Products: ${searchData.results.products?.length || 0}`);
        console.log(`- Sellers: ${searchData.results.sellers?.length || 0}`);
        console.log('-----------------------------------');
    };

    try {
        await testUser('customer@test.com', 'password123');
        await testUser('seller@test.com', 'password123');
        await testUser('admin@circuitzone.com', 'admin@circuitzone');

        console.log('✓ Verification complete!');
    } catch (error) {
        console.error('✗ Verification failed:', error.message);
    }
}

verifySearch();
