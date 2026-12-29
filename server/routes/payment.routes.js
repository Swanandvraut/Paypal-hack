const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { createPaymentOrder, capturePayment, handleWebhook, getTransactions } = require('../controllers/payment.controller');

// POST /api/payments/webhook - PayPal webhook (no auth, raw body)
router.post('/webhook', express.raw({ type: 'application/json' }), handleWebhook);

// POST /api/payments/create-order
router.post('/create-order', authenticate, createPaymentOrder);

// POST /api/payments/capture/:orderId
router.post('/capture/:orderId', authenticate, capturePayment);

// GET /api/payments/transactions
router.get('/transactions', authenticate, getTransactions);

module.exports = router;

