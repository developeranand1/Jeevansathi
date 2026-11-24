const crypto = require('crypto');

const getKeyId = () => process.env.RAZORPAY_KEY_ID || 'rzp_test_U3tIkxDqsqvyzU';
const getKeySecret = () => process.env.RAZORPAY_KEY_SECRET || 'Xv2EICjVU7LTF8tLpvFPfYk7';

/**
 * Creates an official order on Razorpay servers
 */
async function createRazorpayOrder({ amount_paisa, currency = 'INR', receipt, notes = {} }) {
  const keyId = getKeyId();
  const keySecret = getKeySecret();

  if (!keyId || !keySecret) {
    throw new Error('Razorpay key credentials are missing');
  }

  const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      amount: Math.round(amount_paisa),
      currency,
      receipt: receipt || `rcpt_${Date.now()}`,
      notes
    })
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Razorpay order API failed (${response.status}): ${errorBody}`);
  }

  return await response.json();
}

/**
 * Verifies the HMAC SHA256 signature returned by Razorpay Checkout
 */
function verifyRazorpaySignature({ order_id, payment_id, signature }) {
  const keySecret = getKeySecret();
  if (!keySecret || !order_id || !payment_id || !signature) {
    return false;
  }

  const expectedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(`${order_id}|${payment_id}`)
    .digest('hex');

  return expectedSignature === signature;
}

module.exports = {
  getKeyId,
  getKeySecret,
  createRazorpayOrder,
  verifyRazorpaySignature
};
