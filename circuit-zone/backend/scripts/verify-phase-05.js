// Phase 05 Verification Script
// Tests shipment creation, tracking, and status updates

import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';
let authToken = '';
let orderId = '';
let trackingNumber = '';

// Helper to set auth header
const getConfig = () => ({
    headers: { 'Content-Type': 'application/json' },
    withCredentials: true
});

async function runTests() {
    console.log('=== Phase 05: Logistics & Delivery Tracking Verification ===\n');

    try {
        // Step 1: Login as customer
        console.log('1. Logging in as customer...');
        const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
            email: 'customer@test.com',
            password: 'password123'
        }, getConfig());
        console.log('✓ Login successful\n');

        // Step 2: Get user's orders
        console.log('2. Fetching user orders...');
        const ordersRes = await axios.get(`${BASE_URL}/orders/my-orders`, getConfig());

        if (ordersRes.data.length === 0) {
            console.log('⚠ No orders found. Please create an order first through the UI.\n');
            return;
        }

        // Find a confirmed order
        const confirmedOrder = ordersRes.data.find(o => o.status === 'CONFIRMED');
        if (!confirmedOrder) {
            console.log('⚠ No confirmed orders found. Please complete a payment first.\n');
            return;
        }

        orderId = confirmedOrder._id;
        console.log(`✓ Found confirmed order: ${orderId}\n`);

        // Step 3: Get shipment by order ID
        console.log('3. Fetching shipment for order...');
        const shipmentRes = await axios.get(`${BASE_URL}/shipments/order/${orderId}`, getConfig());

        if (!shipmentRes.data.success) {
            console.log('✗ Failed to fetch shipment\n');
            return;
        }

        const shipment = shipmentRes.data.shipment;
        trackingNumber = shipment.trackingNumber;
        console.log(`✓ Shipment found!`);
        console.log(`  Tracking Number: ${trackingNumber}`);
        console.log(`  Status: ${shipment.status}`);
        console.log(`  Location: ${shipment.currentLocation}`);
        console.log(`  Estimated Delivery: ${new Date(shipment.estimatedDelivery).toDateString()}\n`);

        // Step 4: Track by tracking number (public endpoint)
        console.log('4. Testing public tracking endpoint...');
        const trackRes = await axios.get(`${BASE_URL}/shipments/track/${trackingNumber}`);

        if (!trackRes.data.success) {
            console.log('✗ Failed to track shipment\n');
            return;
        }
        console.log(`✓ Public tracking successful`);
        console.log(`  Current Status: ${trackRes.data.shipment.status}\n`);

        // Step 5: Simulate shipment progress
        console.log('5. Simulating shipment progress...');
        const simulateRes = await axios.post(`${BASE_URL}/shipments/${shipment._id}/simulate`, {}, getConfig());

        if (!simulateRes.data.success) {
            console.log('✗ Failed to simulate progress\n');
            return;
        }
        console.log(`✓ Shipment progressed to: ${simulateRes.data.shipment.status}`);
        console.log(`  Location: ${simulateRes.data.shipment.currentLocation}\n`);

        // Step 6: Verify status history
        console.log('6. Verifying status history...');
        const updatedTrackRes = await axios.get(`${BASE_URL}/shipments/track/${trackingNumber}`);
        const statusHistory = updatedTrackRes.data.shipment.statusHistory;
        console.log(`✓ Status history has ${statusHistory.length} entries:`);
        statusHistory.forEach((entry, idx) => {
            console.log(`  ${idx + 1}. ${entry.status} - ${entry.location} (${new Date(entry.timestamp).toLocaleString()})`);
        });
        console.log();

        // Step 7: Test manual status update
        console.log('7. Testing manual status update...');
        const updateRes = await axios.put(`${BASE_URL}/shipments/${shipment._id}/status`, {
            status: 'IN_TRANSIT',
            location: 'Regional Hub - City Center',
            note: 'Package is being transferred to destination city'
        }, getConfig());

        if (!updateRes.data.success) {
            console.log('✗ Failed to update status\n');
            return;
        }
        console.log(`✓ Status updated to: ${updateRes.data.shipment.status}`);
        console.log(`  Location: ${updateRes.data.shipment.currentLocation}\n`);

        console.log('=== All Phase 05 Tests Passed! ===\n');
        console.log('Summary:');
        console.log('✓ Shipment creation on order confirmation');
        console.log('✓ Tracking by order ID (authenticated)');
        console.log('✓ Tracking by tracking number (public)');
        console.log('✓ Shipment progress simulation');
        console.log('✓ Manual status updates');
        console.log('✓ Status history tracking');

    } catch (error) {
        console.error('✗ Test failed:', error.response?.data || error.message);
    }
}

runTests();
