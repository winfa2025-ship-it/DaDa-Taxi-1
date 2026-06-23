const express = require('express');
const router = express.Router();

// Stripe integration for subscriptions and KYC
// In production, you would: const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Subscription plans
const PLANS = {
    monthly: {
        name: 'Monthly',
        price: 1.00,
        period: 'month',
        stripeLink: process.env.STRIPE_MONTHLY_LINK
    },
    quarterly: {
        name: 'Quarterly',
        price: 2.60,
        period: '3 months',
        stripeLink: process.env.STRIPE_QUARTERLY_LINK
    },
    semiannual: {
        name: '6 Months',
        price: 5.00,
        period: '6 months',
        stripeLink: process.env.STRIPE_SEMIANNUAL_LINK
    },
    annual: {
        name: 'Annual',
        price: 10.00,
        period: '12 months',
        stripeLink: process.env.STRIPE_ANNUAL_LINK
    }
};

// GET /api/stripe/plans - Get subscription plans
router.get('/plans', (req, res) => {
    res.json({ plans: PLANS });
});

// POST /api/stripe/checkout - Create checkout session
router.post('/checkout', async (req, res) => {
    const { planId, userId, email } = req.body;

    if (!planId || !PLANS[planId]) {
        return res.status(400).json({ error: 'Invalid plan' });
    }

    const plan = PLANS[planId];

    // In production, create a Stripe Checkout Session:
    /*
    try {
        const session = await stripe.checkout.sessions.create({
            customer_email: email,
            payment_method_types: ['card'],
            line_items: [{
                price_data: {
                    currency: 'usd',
                    product_data: { name: `DaDa Taxi - ${plan.name} Plan` },
                    unit_amount: Math.round(plan.price * 100),
                },
                quantity: 1,
            }],
            mode: 'payment',
            success_url: `${req.headers.origin}/?subscription=success`,
            cancel_url: `${req.headers.origin}/?subscription=cancelled`,
            metadata: { userId, planId }
        });
        res.json({ checkoutUrl: session.url });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
    */

    // For now, redirect to Stripe payment links
    res.json({
        checkoutUrl: plan.stripeLink,
        plan: plan.name,
        price: plan.price
    });
});

// POST /api/stripe/webhook - Handle Stripe webhooks
router.post('/webhook', express.raw({ type: 'application/json' }), (req, res) => {
    const sig = req.headers['stripe-signature'];

    // In production, verify webhook signature:
    /*
    try {
        const event = stripe.webhooks.constructEvent(
            req.body, sig, process.env.STRIPE_WEBHOOK_SECRET
        );
        handleStripeEvent(event);
        res.json({ received: true });
    } catch (err) {
        res.status(400).send(`Webhook Error: ${err.message}`);
    }
    */

    // Demo handler
    console.log('Stripe webhook received');
    res.json({ received: true });
});

// POST /api/stripe/kyc/start - Start KYC verification via Stripe Identity
router.post('/kyc/start', async (req, res) => {
    const { userId, email, phone, country } = req.body;

    if (!userId || !email) {
        return res.status(400).json({ error: 'User ID and email are required' });
    }

    // In production, create a Stripe Identity verification session:
    /*
    try {
        const verificationSession = await stripe.identity.verificationSessions.create({
            type: 'document',
            metadata: { userId },
            options: {
                document: {
                    allowed_types: ['driving_license', 'passport', 'id_card'],
                    require_live_capture: true,
                    require_matching_selfie: true,
                },
            },
            return_url: `${req.headers.origin}/profile?kyc=complete`,
        });
        
        res.json({
            verificationUrl: verificationSession.url,
            verificationId: verificationSession.id
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
    */

    // Demo response
    res.json({
        verificationUrl: `https://verify.stripe.com/demo/start?user=${userId}`,
        verificationId: `vs_${Date.now()}`,
        status: 'requires_input',
        _demo: true
    });
});

// GET /api/stripe/kyc/status/:verificationId - Check KYC status
router.get('/kyc/status/:verificationId', async (req, res) => {
    const { verificationId } = req.params;

    // In production, retrieve from Stripe:
    /*
    try {
        const session = await stripe.identity.verificationSessions.retrieve(verificationId);
        res.json({
            status: session.status, // requires_input, processing, verified, requires_action
            lastError: session.last_error,
            verifiedOutputs: session.verified_outputs
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
    */

    // Demo response
    res.json({
        verificationId,
        status: 'verified',
        verifiedOutputs: {
            dob: { day: 15, month: 6, year: 1990 },
            idNumber: '****1234',
            firstName: 'Verified',
            lastName: 'User',
            documentType: 'passport'
        },
        _demo: true
    });
});

// POST /api/stripe/kyc/webhook - KYC verification webhook
router.post('/kyc/webhook', express.raw({ type: 'application/json' }), (req, res) => {
    // In production, handle identity.verification_session.* events
    console.log('KYC webhook received');
    res.json({ received: true });
});

// GET /api/stripe/subscription-status/:userId - Check subscription status
router.get('/subscription-status/:userId', (req, res) => {
    const { userId } = req.params;

    // In production, query your database
    res.json({
        userId,
        subscribed: true,
        plan: 'quarterly',
        expiryDate: '2025-09-23',
        autoRenew: true
    });
});

module.exports = router;
