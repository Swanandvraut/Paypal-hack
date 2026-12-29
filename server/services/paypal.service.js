const axios = require('axios');

const PAYPAL_BASE_URL = process.env.PAYPAL_BASE_URL || 'https://api-m.sandbox.paypal.com';

const isConfigured = () =>
  process.env.PAYPAL_CLIENT_ID &&
  process.env.PAYPAL_CLIENT_ID !== 'your_paypal_sandbox_client_id' &&
  process.env.PAYPAL_CLIENT_SECRET &&
  process.env.PAYPAL_CLIENT_SECRET !== 'your_paypal_sandbox_client_secret';

/**
 * Get OAuth 2.0 access token from PayPal
 */
const getAccessToken = async () => {
  if (!isConfigured()) {
    throw new Error('PayPal credentials not configured');
  }

  const credentials = Buffer.from(
    `${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`
  ).toString('base64');

  const response = await axios.post(
    `${PAYPAL_BASE_URL}/v1/oauth2/token`,
    'grant_type=client_credentials',
    {
      headers: {
        Authorization: `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    }
  );

  return response.data.access_token;
};

/**
 * Create a PayPal order for a job payment
 * @param {number} amount - Payment amount
 * @param {string} currency - Currency code (default: USD)
 * @param {string} description - Order description
 * @param {object} metadata - Custom metadata (jobId, projectId, etc.)
 */
const createOrder = async (amount, currency = 'USD', description = 'Skill2Earn Payment', metadata = {}) => {
  if (!isConfigured()) {
    // Return a demo order for testing
    return {
      id: `DEMO-ORDER-${Date.now()}`,
      status: 'CREATED',
      links: [
        {
          href: `https://www.sandbox.paypal.com/checkoutnow?token=DEMO-${Date.now()}`,
          rel: 'approve',
          method: 'GET'
        }
      ],
      is_demo: true
    };
  }

  const accessToken = await getAccessToken();

  const orderData = {
    intent: 'CAPTURE',
    purchase_units: [
      {
        amount: {
          currency_code: currency,
          value: parseFloat(amount).toFixed(2)
        },
        description,
        custom_id: JSON.stringify(metadata).substring(0, 255)
      }
    ],
    payment_source: {
      paypal: {
        experience_context: {
          payment_method_preference: 'IMMEDIATE_PAYMENT_REQUIRED',
          brand_name: 'Skill2Earn AI',
          locale: 'en-US',
          landing_page: 'LOGIN',
          user_action: 'PAY_NOW',
          return_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment/success`,
          cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment/cancel`
        }
      }
    }
  };

  const response = await axios.post(
    `${PAYPAL_BASE_URL}/v2/checkout/orders`,
    orderData,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    }
  );

  return response.data;
};

/**
 * Capture a PayPal order (complete the payment)
 * @param {string} orderId - PayPal order ID to capture
 */
const captureOrder = async (orderId) => {
  if (!isConfigured() || orderId.startsWith('DEMO-ORDER-')) {
    return {
      id: orderId,
      status: 'COMPLETED',
      purchase_units: [
        {
          payments: {
            captures: [
              {
                id: `DEMO-CAPTURE-${Date.now()}`,
                status: 'COMPLETED',
                amount: { currency_code: 'USD', value: '0.00' }
              }
            ]
          }
        }
      ],
      is_demo: true
    };
  }

  const accessToken = await getAccessToken();

  const response = await axios.post(
    `${PAYPAL_BASE_URL}/v2/checkout/orders/${orderId}/capture`,
    {},
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    }
  );

  return response.data;
};

/**
 * Verify a PayPal webhook signature
 * @param {object} headers - Request headers from PayPal webhook
 * @param {string|object} body - Raw request body
 */
const verifyWebhookSignature = async (headers, body) => {
  if (!isConfigured() || !process.env.PAYPAL_WEBHOOK_ID || process.env.PAYPAL_WEBHOOK_ID === 'your_paypal_webhook_id') {
    console.warn('PayPal webhook verification skipped - not configured');
    return { verification_status: 'SUCCESS', is_demo: true };
  }

  try {
    const accessToken = await getAccessToken();

    const verificationData = {
      auth_algo: headers['paypal-auth-algo'],
      cert_url: headers['paypal-cert-url'],
      transmission_id: headers['paypal-transmission-id'],
      transmission_sig: headers['paypal-transmission-sig'],
      transmission_time: headers['paypal-transmission-time'],
      webhook_id: process.env.PAYPAL_WEBHOOK_ID,
      webhook_event: typeof body === 'string' ? JSON.parse(body) : body
    };

    const response = await axios.post(
      `${PAYPAL_BASE_URL}/v1/notifications/verify-webhook-signature`,
      verificationData,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return response.data;
  } catch (err) {
    console.error('Webhook verification error:', err.message);
    throw err;
  }
};

/**
 * Get order details from PayPal
 * @param {string} orderId - PayPal order ID
 */
const getOrderDetails = async (orderId) => {
  if (!isConfigured() || orderId.startsWith('DEMO-ORDER-')) {
    return { id: orderId, status: 'CREATED', is_demo: true };
  }

  const accessToken = await getAccessToken();

  const response = await axios.get(
    `${PAYPAL_BASE_URL}/v2/checkout/orders/${orderId}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` }
    }
  );

  return response.data;
};

module.exports = { getAccessToken, createOrder, captureOrder, verifyWebhookSignature, getOrderDetails, isConfigured };

