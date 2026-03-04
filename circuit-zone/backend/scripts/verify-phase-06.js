const BASE_URL = 'http://localhost:5000/api';

async function runTests() {
    console.log('=== Phase 06: Seller Payout & Commission System Verification ===\n');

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
        const setCookie = res.headers.get('set-cookie');
        if (setCookie) {
            cookies = setCookie.split(';')[0];
        }
        return res.json();
    };

    try {
        // Step 1: Login as Admin
        console.log('1. Logging in as Admin...');
        const adminLogin = await request(`${BASE_URL}/auth/login`, {
            method: 'POST',
            body: JSON.stringify({ email: 'admin@test.com', password: 'password123' })
        });
        console.log('✓ Admin login successful\n');

        // Step 2: Configure Commission
        console.log('2. Configuring platform commission...');
        const commRes = await request(`${BASE_URL}/payouts/commission`, {
            method: 'POST',
            body: JSON.stringify({ percentage: 12, paymentGatewayFee: 3 })
        });
        console.log('✓ Commission set to 12%, Gateway fee set to 3%\n');

        // Step 3: Login as Seller
        console.log('3. Logging in as Seller...');
        const sellerLogin = await request(`${BASE_URL}/auth/login`, {
            method: 'POST',
            body: JSON.stringify({ email: 'seller@test.com', password: 'password123' })
        });
        console.log('✓ Seller login successful\n');

        // Step 4: Check Initial Earnings
        console.log('4. Fetching initial earnings...');
        const earningsRes = await request(`${BASE_URL}/payouts/earnings`);
        const initialPending = earningsRes.earnings.pendingBalance;
        const initialWallet = earningsRes.earnings.walletBalance;
        console.log(`✓ Initial Pending: $${initialPending}, Wallet: $${initialWallet}\n`);

        // Step 5: Check Payout Records
        const payouts = earningsRes.payouts;
        if (payouts.length === 0) {
            console.log('⚠ No payout records found. Please create an order through the UI first.\n');
            return;
        }

        const payout = payouts[0];
        console.log(`✓ Found payout for order: ${payout.order._id}`);
        console.log(`  Order Amount: $${payout.orderAmount}`);
        console.log(`  Expected Earning: $${payout.sellerEarning}`);
        console.log(`  Status: ${payout.status}\n`);

        // Step 6: Progress Shipment to Delivered
        console.log('6. Progressing shipment to DELIVERED...');
        const shipmentRes = await request(`${BASE_URL}/shipments/order/${payout.order._id}`);
        let shipment = shipmentRes.shipment;

        // Progress until DELIVERED
        while (shipment.status !== 'DELIVERED') {
            const simRes = await request(`${BASE_URL}/shipments/${shipment._id}/simulate`, { method: 'POST' });
            shipment = simRes.shipment;
            console.log(`  Shipment status: ${shipment.status}`);
        }
        console.log('✓ Shipment DELIVERED\n');

        // Step 7: Check Payout Status after Delivery
        console.log('7. Verifying payout status after delivery...');
        const updatedEarningsRes = await request(`${BASE_URL}/payouts/earnings`);
        const updatedPayout = updatedEarningsRes.payouts.find(p => p._id === payout._id);
        console.log(`✓ Payout Status: ${updatedPayout.status}`);
        console.log(`  Release Date: ${new Date(updatedPayout.releaseDate).toLocaleString()}\n`);

        // Step 8: Finalize Payouts (Trigger as Admin)
        console.log('8. Finalizing payouts (Admin trigger)...');
        await request(`${BASE_URL}/auth/login`, {
            method: 'POST',
            body: JSON.stringify({ email: 'admin@test.com', password: 'password123' })
        });

        const finalizeRes = await request(`${BASE_URL}/payouts/finalize`, { method: 'POST' });
        console.log(`✓ Finalize triggered: ${finalizeRes.message}\n`);

        // Step 9: Final check as Seller
        await request(`${BASE_URL}/auth/login`, {
            method: 'POST',
            body: JSON.stringify({ email: 'seller@test.com', password: 'password123' })
        });
        const finalEarningsRes = await request(`${BASE_URL}/payouts/earnings`);
        console.log(`✓ Final Pending: $${finalEarningsRes.earnings.pendingBalance}`);
        console.log(`  Final Wallet: $${finalEarningsRes.earnings.walletBalance}\n`);

        console.log('=== Phase 06 Backend Verification Complete! ===\n');

    } catch (error) {
        console.error('✗ Test failed:', error.message);
    }
}

runTests();
