const express = require('express');
const router = express.Router();
const fetch = require('node-fetch');

const UBER_API_BASE = process.env.UBER_API_BASE || 'https://api.uber.com/v1.2';
const UBER_SERVER_TOKEN = process.env.UBER_SERVER_TOKEN;

// Middleware: Check subscription
function checkSubscription(req, res, next) {
    // In production, verify user's subscription from database
    // For now, pass through
    next();
}

// Middleware: Add Uber auth header
function uberHeaders() {
    return {
        'Authorization': `Token ${UBER_SERVER_TOKEN}`,
        'Accept-Language': 'en_US',
        'Content-Type': 'application/json'
    };
}

// GET /api/uber/products - Get available ride types by location
router.get('/products', checkSubscription, async (req, res) => {
    const { latitude, longitude } = req.query;

    if (!latitude || !longitude) {
        return res.status(400).json({ error: 'Latitude and longitude are required' });
    }

    try {
        const response = await fetch(
            `${UBER_API_BASE}/products?latitude=${latitude}&longitude=${longitude}`,
            { headers: uberHeaders() }
        );

        const data = await response.json();

        if (data.message) {
            return res.status(response.status).json({ error: data.message });
        }

        // Map Uber products to our categories
        const mapped = (data.products || []).map(product => ({
            id: product.product_id,
            name: product.display_name,
            description: product.description,
            capacity: product.capacity,
            image: product.image,
            category: mapCategory(product.display_name),
            shared: product.shared,
            upfrontPriceEnabled: product.upfront_price_enabled
        }));

        res.json({ products: mapped });
    } catch (error) {
        console.error('Uber products error:', error);
        // Return demo data if API is unavailable
        res.json({
            products: getDemoProducts(),
            _demo: true
        });
    }
});

// POST /api/uber/estimate - Get price estimate
router.post('/estimate', checkSubscription, async (req, res) => {
    const {
        startLatitude, startLongitude,
        endLatitude, endLongitude,
        productId
    } = req.body;

    if (!startLatitude || !startLongitude || !endLatitude || !endLongitude) {
        return res.status(400).json({ error: 'Start and end coordinates are required' });
    }

    try {
        let url = `${UBER_API_BASE}/estimates/price?start_latitude=${startLatitude}&start_longitude=${startLongitude}&end_latitude=${endLatitude}&end_longitude=${endLongitude}`;
        if (productId) url += `&product_id=${productId}`;

        const response = await fetch(url, { headers: uberHeaders() });
        const data = await response.json();

        if (data.message) {
            return res.status(response.status).json({ error: data.message });
        }

        const estimates = (data.prices || []).map(price => ({
            productId: price.product_id,
            productName: price.display_name,
            currencyCode: price.currency_code,
            estimate: price.estimate,
            lowEstimate: price.low_estimate,
            highEstimate: price.high_estimate,
            duration: price.duration,
            distance: price.distance,
            surgeMultiplier: price.surge_multiplier
        }));

        res.json({ estimates });
    } catch (error) {
        console.error('Uber estimate error:', error);
        res.json({
            estimates: getDemoEstimates(),
            _demo: true
        });
    }
});

// POST /api/uber/estimate-time - Get time estimate
router.post('/estimate-time', checkSubscription, async (req, res) => {
    const { startLatitude, startLongitude, productId } = req.body;

    if (!startLatitude || !startLongitude) {
        return res.status(400).json({ error: 'Start coordinates are required' });
    }

    try {
        let url = `${UBER_API_BASE}/estimates/time?start_latitude=${startLatitude}&start_longitude=${startLongitude}`;
        if (productId) url += `&product_id=${productId}`;

        const response = await fetch(url, { headers: uberHeaders() });
        const data = await response.json();

        if (data.message) {
            return res.status(response.status).json({ error: data.message });
        }

        const times = (data.times || []).map(time => ({
            productId: time.product_id,
            productName: time.display_name,
            estimate: time.estimate,
            description: time.description
        }));

        res.json({ times });
    } catch (error) {
        console.error('Uber time estimate error:', error);
        res.json({
            times: getDemoTimes(),
            _demo: true
        });
    }
});

// POST /api/uber/request - Request a ride
router.post('/request', checkSubscription, async (req, res) => {
    const {
        productId,
        startLatitude, startLongitude, startAddress,
        endLatitude, endLongitude, endAddress,
        paymentMethodId
    } = req.body;

    // Note: Ride requests require OAuth 2.0 user token, not server token
    // This would need the user to authenticate with Uber first
    try {
        const response = await fetch(`${UBER_API_BASE}/requests`, {
            method: 'POST',
            headers: {
                ...uberHeaders(),
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                product_id: productId,
                start: {
                    latitude: startLatitude,
                    longitude: startLongitude
                },
                end: {
                    latitude: endLatitude,
                    longitude: endLongitude
                }
            })
        });

        const data = await response.json();

        if (data.message) {
            return res.status(response.status).json({ error: data.message });
        }

        res.json({ ride: data });
    } catch (error) {
        console.error('Uber request error:', error);
        res.json({
            ride: getDemoRide(startAddress, endAddress),
            _demo: true
        });
    }
});

// GET /api/uber/ride/:rideId - Get ride details
router.get('/ride/:rideId', checkSubscription, async (req, res) => {
    const { rideId } = req.params;

    try {
        const response = await fetch(`${UBER_API_BASE}/requests/${rideId}`, {
            headers: uberHeaders()
        });

        const data = await response.json();

        if (data.message) {
            return res.status(response.status).json({ error: data.message });
        }

        res.json({ ride: data });
    } catch (error) {
        console.error('Uber ride details error:', error);
        res.json({
            ride: getDemoRideDetails(rideId),
            _demo: true
        });
    }
});

// DELETE /api/uber/ride/:rideId - Cancel ride
router.delete('/ride/:rideId', checkSubscription, async (req, res) => {
    const { rideId } = req.params;

    try {
        const response = await fetch(`${UBER_API_BASE}/requests/${rideId}`, {
            method: 'DELETE',
            headers: uberHeaders()
        });

        if (response.status === 204) {
            return res.json({ success: true, message: 'Ride cancelled' });
        }

        const data = await response.json();
        res.status(response.status).json(data);
    } catch (error) {
        console.error('Uber cancel error:', error);
        res.json({ success: true, message: 'Ride cancelled (demo)', _demo: true });
    }
});

// GET /api/uber/regions - Get Uber service regions
router.get('/regions', (req, res) => {
    res.json({
        regions: [
            { code: 'us', name: 'United States', flag: '🇺🇸', currency: 'USD' },
            { code: 'uk', name: 'United Kingdom', flag: '🇬🇧', currency: 'GBP' },
            { code: 'ca', name: 'Canada', flag: '🇨🇦', currency: 'CAD' },
            { code: 'au', name: 'Australia', flag: '🇦🇺', currency: 'AUD' },
            { code: 'de', name: 'Germany', flag: '🇩🇪', currency: 'EUR' },
            { code: 'fr', name: 'France', flag: '🇫🇷', currency: 'EUR' },
            { code: 'jp', name: 'Japan', flag: '🇯🇵', currency: 'JPY' },
            { code: 'kr', name: 'South Korea', flag: '🇰🇷', currency: 'KRW' },
            { code: 'sg', name: 'Singapore', flag: '🇸🇬', currency: 'SGD' },
            { code: 'hk', name: 'Hong Kong', flag: '🇭🇰', currency: 'HKD' },
            { code: 'tw', name: 'Taiwan', flag: '🇹🇼', currency: 'TWD' },
            { code: 'mx', name: 'Mexico', flag: '🇲🇽', currency: 'MXN' },
            { code: 'br', name: 'Brazil', flag: '🇧🇷', currency: 'BRL' },
            { code: 'in', name: 'India', flag: '🇮🇳', currency: 'INR' },
            { code: 'ae', name: 'UAE', flag: '🇦🇪', currency: 'AED' },
            { code: 'za', name: 'South Africa', flag: '🇿🇦', currency: 'ZAR' },
            { code: 'eg', name: 'Egypt', flag: '🇪🇬', currency: 'EGP' },
            { code: 'ng', name: 'Nigeria', flag: '🇳🇬', currency: 'NGN' },
            { code: 'ke', name: 'Kenya', flag: '🇰🇪', currency: 'KES' },
            { code: 'sa', name: 'Saudi Arabia', flag: '🇸🇦', currency: 'SAR' }
        ]
    });
});

// Helper: Map Uber product names to our categories
function mapCategory(name) {
    const n = (name || '').toLowerCase();
    if (n.includes('pool') || n.includes('share') || n.includes('express')) return 'economy';
    if (n.includes('black') || n.includes('lux') || n.includes('premium') || n.includes('suv')) return 'premium';
    if (n.includes('xl') || n.includes('truck') || n.includes('cargo')) return 'truck';
    return 'economy';
}

// Demo data fallbacks
function getDemoProducts() {
    return [
        { id: 'demo_economy', name: 'UberX', description: 'Affordable rides', capacity: 4, category: 'economy', shared: false },
        { id: 'demo_premium', name: 'Uber Black', description: 'Luxury rides', capacity: 4, category: 'premium', shared: false },
        { id: 'demo_truck', name: 'UberXL', description: 'Large vehicle', capacity: 6, category: 'truck', shared: false }
    ];
}

function getDemoEstimates() {
    return [
        { productId: 'demo_economy', productName: 'UberX', currencyCode: 'USD', estimate: '$15-20', lowEstimate: 15, highEstimate: 20, duration: 1200, distance: 5.2, surgeMultiplier: 1.0 },
        { productId: 'demo_premium', productName: 'Uber Black', currencyCode: 'USD', estimate: '$30-40', lowEstimate: 30, highEstimate: 40, duration: 1200, distance: 5.2, surgeMultiplier: 1.0 },
        { productId: 'demo_truck', productName: 'UberXL', currencyCode: 'USD', estimate: '$22-28', lowEstimate: 22, highEstimate: 28, duration: 1200, distance: 5.2, surgeMultiplier: 1.0 }
    ];
}

function getDemoTimes() {
    return [
        { productId: 'demo_economy', productName: 'UberX', estimate: 300, description: '5 min away' },
        { productId: 'demo_premium', productName: 'Uber Black', estimate: 480, description: '8 min away' },
        { productId: 'demo_truck', productName: 'UberXL', estimate: 600, description: '10 min away' }
    ];
}

function getDemoRide(start, end) {
    return {
        request_id: `DD${Date.now()}`,
        status: 'processing',
        vehicle: { make: 'Toyota', model: 'Camry', year: 2023, license_plate: 'ABC 1234' },
        driver: { name: 'John D.', rating: 4.9, phone_number: '+1234567890', picture_url: '' },
        pickup: { address: start || '123 Main St' },
        destination: { address: end || '456 Park Ave' }
    };
}

function getDemoRideDetails(rideId) {
    return {
        request_id: rideId,
        status: 'arriving',
        vehicle: { make: 'Toyota', model: 'Camry', year: 2023, license_plate: 'ABC 1234' },
        driver: { name: 'John D.', rating: 4.9, phone_number: '+1234567890' },
        eta: 5
    };
}

module.exports = router;
