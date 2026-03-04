const BASE_URL = 'http://localhost:5000/api';

async function setup() {
    console.log('=== Setting up test data for Phase 06 ===\n');

    let cookies = '';
    const request = async (url, options = {}) => {
        const res = await fetch(url, {
            ...options,
            headers: {
                ...options.headers,
                'Content-Type': 'application/json',
                'Cookie': cookies
            }
        });
        const contentType = res.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            const data = await res.json();
            const setCookie = res.headers.get('set-cookie');
            if (setCookie) cookies = setCookie.split(';')[0];
            if (!res.ok) {
                console.error(`Request to ${url} failed with status ${res.status}:`, data);
                throw new Error(data.message || `Request failed with status ${res.status}`);
            }
            return data;
        } else {
            const text = await res.text();
            console.error(`Request to ${url} returned non-JSON response (${res.status}):`, text.slice(0, 200));
            throw new Error(`Non-JSON response from ${url}`);
        }
    };

    try {
        // 1. Register Admin
        console.log('1. Registering Admin...');
        await request(`${BASE_URL}/auth/register`, {
            method: 'POST',
            body: JSON.stringify({ name: 'Admin User', email: 'admin@test.com', password: 'password123', role: 'admin' })
        });

        // 2. Register Seller
        console.log('2. Registering Seller Account...');
        await request(`${BASE_URL}/auth/register`, {
            method: 'POST',
            body: JSON.stringify({ name: 'Test Seller', email: 'seller@test.com', password: 'password123', role: 'seller' })
        });

        // Login as seller and complete profile
        console.log('3. Completing Seller Profile...');
        await request(`${BASE_URL}/auth/login`, {
            method: 'POST',
            body: JSON.stringify({ email: 'seller@test.com', password: 'password123' })
        });

        await request(`${BASE_URL}/seller/register`, {
            method: 'POST',
            body: JSON.stringify({ storeName: 'Test Store', description: 'Best electronics' })
        });

        // 4. Register Customer
        console.log('4. Registering Customer...');
        await request(`${BASE_URL}/auth/register`, {
            method: 'POST',
            body: JSON.stringify({ name: 'Test Customer', email: 'customer@test.com', password: 'password123', role: 'customer' })
        });

        // 5. Create Product
        console.log('5. Creating Product...');
        await request(`${BASE_URL}/auth/login`, {
            method: 'POST',
            body: JSON.stringify({ email: 'seller@test.com', password: 'password123' })
        });

        const prodRes = await request(`${BASE_URL}/products`, {
            method: 'POST',
            body: JSON.stringify({
                name: 'Test Gadget',
                brand: 'TestBrand',
                category: 'Electronics',
                description: 'A test product',
                price: 100,
                stockQuantity: 50
            })
        });
        const productId = prodRes.product._id;

        // 6. Create Order
        console.log('6. Creating Order...');
        await request(`${BASE_URL}/auth/login`, {
            method: 'POST',
            body: JSON.stringify({ email: 'customer@test.com', password: 'password123' })
        });

        // Add to cart first
        await request(`${BASE_URL}/cart`, {
            method: 'POST',
            body: JSON.stringify({ productId, quantity: 1 })
        });

        const orderRes = await request(`${BASE_URL}/orders`, {
            method: 'POST',
            body: JSON.stringify({
                shippingAddress: { street: '123 Test St', city: 'Test City', zip: '12345', country: 'Testland' }
            })
        });
        const orderId = orderRes.order._id;

        // 7. Process Payment (Confirm order and trigger payout)
        console.log('7. Finalizing Payment...');
        await request(`${BASE_URL}/orders/${orderId}/pay`, {
            method: 'POST',
            body: JSON.stringify({ outcome: 'SUCCESS' })
        });

        console.log('\n✓ Test data setup complete!');
        console.log(`  Admin: admin@test.com / password123`);
        console.log(`  Seller: seller@test.com / password123`);
        console.log(`  Customer: customer@test.com / password123`);
        console.log(`  Order ID: ${orderId}`);

    } catch (error) {
        console.error('✗ Setup failed:', error.message);
    }
}

setup();
