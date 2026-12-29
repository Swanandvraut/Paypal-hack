const { supabaseAdmin } = require('../config/supabase');
const { success, error } = require('../utils/response');
const paypalService = require('../services/paypal.service');

/**
 * POST /api/payments/create-order
 * Create a PayPal order for a project payment
 */
const createPaymentOrder = async (req, res) => {
  try {
    const { project_id, amount, currency = 'USD', description } = req.body;

    if (!project_id || !amount) {
      return error(res, 'project_id and amount are required', 400);
    }

    // Verify project and client
    const { data: project } = await supabaseAdmin
      .from('projects')
      .select('id, client_id, freelancer_id, agreed_budget, currency, status, jobs(title)')
      .eq('id', project_id)
      .single();

    if (!project) return error(res, 'Project not found', 404);
    if (project.client_id !== req.user.id) return error(res, 'Only the client can create payment orders', 403);
    if (!['active', 'pending_payment'].includes(project.status)) {
      return error(res, 'Project is not in a payable state', 400);
    }

    const orderDescription = description || `Payment for: ${project.jobs?.title || 'Skill2Earn Project'}`;

    // Create PayPal order
    const order = await paypalService.createOrder(
      amount,
      currency,
      orderDescription,
      { project_id, client_id: req.user.id, freelancer_id: project.freelancer_id }
    );

    // Record pending transaction
    const { data: transaction } = await supabaseAdmin
      .from('transactions')
      .insert({
        project_id,
        job_id: null,
        payer_id: req.user.id,
        payee_id: project.freelancer_id,
        amount: parseFloat(amount),
        currency,
        paypal_order_id: order.id,
        status: 'pending'
      })
      .select()
      .single();

    return success(res, {
      order_id: order.id,
      approve_url: order.links?.find(l => l.rel === 'approve')?.href,
      transaction_id: transaction?.id,
      is_demo: order.is_demo || false
    }, 'Payment order created');
  } catch (err) {
    console.error('createPaymentOrder error:', err.message);
    return error(res, 'Failed to create payment order', 500, err.message);
  }
};

/**
 * POST /api/payments/capture/:orderId
 * Capture (complete) a PayPal payment
 */
const capturePayment = async (req, res) => {
  try {
    const { orderId } = req.params;

    // Find the transaction
    const { data: transaction } = await supabaseAdmin
      .from('transactions')
      .select('*, projects(client_id, freelancer_id, job_id)')
      .eq('paypal_order_id', orderId)
      .single();

    if (!transaction) return error(res, 'Transaction not found', 404);
    if (transaction.payer_id !== req.user.id) return error(res, 'Unauthorized', 403);
    if (transaction.status === 'completed') return error(res, 'Payment already completed', 400);

    // Capture the PayPal order
    const capture = await paypalService.captureOrder(orderId);
    const captureId = capture.purchase_units?.[0]?.payments?.captures?.[0]?.id;
    const captureStatus = capture.purchase_units?.[0]?.payments?.captures?.[0]?.status || capture.status;

    const isSuccess = captureStatus === 'COMPLETED';

    // Update transaction
    await supabaseAdmin
      .from('transactions')
      .update({
        paypal_capture_id: captureId,
        status: isSuccess ? 'completed' : 'failed',
        updated_at: new Date().toISOString()
      })
      .eq('paypal_order_id', orderId);

    if (isSuccess) {
      // Update project status to completed
      await supabaseAdmin
        .from('projects')
        .update({ status: 'completed', completed_at: new Date().toISOString() })
        .eq('id', transaction.project_id);

      // Notify freelancer of payment
      await supabaseAdmin.from('notifications').insert({
        user_id: transaction.payee_id,
        title: 'Payment Received!',
        message: `You received a payment of $${transaction.amount} ${transaction.currency}.`,
        type: 'payment',
        metadata: { transaction_id: transaction.id, project_id: transaction.project_id }
      });
    }

    return success(res, {
      status: isSuccess ? 'completed' : 'failed',
      capture_id: captureId,
      amount: transaction.amount,
      currency: transaction.currency,
      is_demo: capture.is_demo || false
    }, isSuccess ? 'Payment captured successfully' : 'Payment capture failed');
  } catch (err) {
    console.error('capturePayment error:', err.message);
    return error(res, 'Failed to capture payment', 500, err.message);
  }
};

/**
 * POST /api/payments/webhook
 * Handle PayPal webhook notifications
 */
const handleWebhook = async (req, res) => {
  try {
    const verification = await paypalService.verifyWebhookSignature(req.headers, req.body);

    if (verification.verification_status !== 'SUCCESS') {
      return res.status(400).json({ error: 'Invalid webhook signature' });
    }

    const event = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const eventType = event.event_type;

    console.log(`PayPal webhook: ${eventType}`);

    if (eventType === 'PAYMENT.CAPTURE.COMPLETED') {
      const orderId = event.resource?.supplementary_data?.related_ids?.order_id;
      if (orderId) {
        await supabaseAdmin
          .from('transactions')
          .update({ status: 'completed', updated_at: new Date().toISOString() })
          .eq('paypal_order_id', orderId)
          .eq('status', 'pending');
      }
    } else if (eventType === 'PAYMENT.CAPTURE.REFUNDED') {
      const captureId = event.resource?.id;
      if (captureId) {
        await supabaseAdmin
          .from('transactions')
          .update({ status: 'refunded', updated_at: new Date().toISOString() })
          .eq('paypal_capture_id', captureId);
      }
    }

    res.status(200).json({ received: true });
  } catch (err) {
    console.error('Webhook error:', err.message);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
};

/**
 * GET /api/payments/transactions
 * Get user's transaction history
 */
const getTransactions = async (req, res) => {
  try {
    const userId = req.user.id;

    const { data: transactions, error: err } = await supabaseAdmin
      .from('transactions')
      .select('*, projects(jobs(title))')
      .or(`payer_id.eq.${userId},payee_id.eq.${userId}`)
      .order('created_at', { ascending: false });

    if (err) return error(res, 'Failed to fetch transactions', 500, err.message);

    return success(res, transactions || []);
  } catch (err) {
    return error(res, 'Failed to fetch transactions', 500, err.message);
  }
};

module.exports = { createPaymentOrder, capturePayment, handleWebhook, getTransactions };

