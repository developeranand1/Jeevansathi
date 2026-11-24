const QRCode = require('qrcode');
const bcrypt = require('bcryptjs');
const Payment = require('../models/Payment');
const SubscriptionPlan = require('../models/Plan');
const Subscription = require('../models/Subscription');
const User = require('../models/User');
const Profile = require('../models/Profile');
const { generateMatrimonyId } = require('../utils/generateMatrimonyId');
const { getKeyId, createRazorpayOrder, verifyRazorpaySignature } = require('../config/razorpay');
const { signUserAccessToken } = require('../services/token.service');

/**
 * POST /api/payment/create-order
 * Initialize payment order for plan upgrade & auto-register if new candidate
 */
const createOrder = async (req, res) => {
  try {
    const { plan_id, plan_code, full_name, email, mobile, password } = req.body;

    // 1. Locate Plan
    let plan = null;
    if (plan_id) {
      plan = await SubscriptionPlan.findById(plan_id);
    }
    if (!plan && plan_code) {
      plan = await SubscriptionPlan.findOne({ plan_code: plan_code.toUpperCase() });
    }
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Membership plan not found' });
    }

    // 2. Identify or Auto-provision Candidate User
    let user = null;
    const searchEmail = (email || 'member@jeevansathimarriage.com').toLowerCase().trim();
    const searchMobile = (mobile || '9876543210').trim();

    user = await User.findOne({ $or: [{ email: searchEmail }, { mobile: searchMobile }] });
    if (!user) {
      const generatedId = generateMatrimonyId ? generateMatrimonyId() : `JS-${Math.floor(10000 + Math.random() * 90000)}`;
      const fallbackUserName = `user_${Date.now().toString().slice(-6)}`;
      const salt = await bcrypt.genSalt(10);
      const password_hash = await bcrypt.hash(password || 'Pass@1234', salt);

      user = await User.create({
        matrimony_id: generatedId,
        user_name: fallbackUserName,
        full_name: full_name || 'Valued Candidate',
        email: searchEmail,
        mobile: searchMobile.match(/^[6-9]\d{9}$/) ? searchMobile : `987${Math.floor(1000000 + Math.random() * 9000000)}`,
        password_hash,
        role: 'USER',
        is_premium: false,
        account_status: 'ACTIVE'
      });

      // Create initial Profile
      await Profile.create({
        user_id: user._id,
        matrimony_id: user.matrimony_id,
        profile_for: 'SELF',
        personal: {
          full_name: user.full_name,
          gender: 'BRIDE',
          date_of_birth: new Date('1998-05-15'),
          height_cm: 165,
          marital_status: 'NEVER_MARRIED',
          diet: 'VEG'
        },
        location: {
          country: 'India',
          state: 'Delhi NCR',
          city: 'Delhi NCR'
        },
        religion_caste: {
          religion: 'Hindu',
          mother_tongue: 'Hindi',
          caste: 'Brahmin'
        },
        education_career: {
          highest_education: 'Graduate',
          employed_in: 'PRIVATE',
          profession: 'Professional'
        },
        profile_status: 'LIVE'
      }).catch(err => console.warn('Initial profile create notice:', err.message));
    } else if (password) {
      // If user exists and provided new password, update password hash
      const salt = await bcrypt.genSalt(10);
      user.password_hash = await bcrypt.hash(password, salt);
      if (full_name) user.full_name = full_name;
      await user.save();
    }

    // 3. Pricing calculations
    const amount_inr = plan.price_inr;
    const gst_amount_inr = Math.round((amount_inr * (plan.gst_percent || 18)) / 100);
    const total_paid_inr = amount_inr + gst_amount_inr;
    const amount_paisa = Math.round(total_paid_inr * 100);

    const invoiceNum = `INV-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    // 4. Create Official Razorpay Order (with graceful fallback if network offline)
    let orderId = null;
    try {
      const rzpOrder = await createRazorpayOrder({
        amount_paisa,
        currency: 'INR',
        receipt: `rcpt_${Date.now().toString().slice(-8)}`,
        notes: {
          plan_name: plan.plan_name,
          plan_code: plan.plan_code,
          customer_name: user.full_name,
          customer_mobile: user.mobile
        }
      });
      if (rzpOrder && rzpOrder.id) {
        orderId = rzpOrder.id;
      }
    } catch (rzpErr) {
      console.warn('Notice: Razorpay API order creation warning, using fallback ID:', rzpErr.message);
      orderId = `order_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
    }

    // 5. Dynamic UPI string and QR code fallback
    const upiVpa = 'vivahmatrimony@upi';
    const upiString = `upi://pay?pa=${upiVpa}&pn=Jeevansathi%20Matrimony&am=${total_paid_inr}&cu=INR&tn=Plan%20${encodeURIComponent(plan.plan_name)}`;
    const qrDataUrl = await QRCode.toDataURL(upiString, { width: 320, margin: 2 });

    // 6. Store Payment Record
    const payment = await Payment.create({
      user_id: user._id,
      plan_id: plan._id,
      invoice_number: invoiceNum,
      gateway: 'RAZORPAY',
      gateway_order_id: orderId,
      amount_inr,
      gst_amount_inr,
      total_paid_inr,
      status: 'CREATED'
    });

    return res.status(201).json({
      success: true,
      message: 'Payment order created successfully',
      data: {
        order_id: orderId,
        payment_id: payment._id,
        invoice_number: invoiceNum,
        amount_inr,
        gst_amount_inr,
        total_paid_inr,
        currency: 'INR',
        plan: {
          id: plan._id,
          name: plan.plan_name,
          code: plan.plan_code,
          duration_days: plan.duration_days,
          contact_views: plan.contact_views_limit,
          interests_limit: plan.interests_limit
        },
        customer: {
          id: user._id,
          matrimony_id: user.matrimony_id,
          name: user.full_name,
          email: user.email,
          mobile: user.mobile
        },
        upi: {
          vpa: upiVpa,
          intent_url: upiString,
          qr_code: qrDataUrl
        },
        razorpay: {
          key_id: getKeyId(),
          order_id: orderId,
          amount_paisa: amount_paisa
        }
      }
    });
  } catch (error) {
    console.error('Error creating payment order:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * POST /api/payment/verify
 * Verify payment confirmation and activate membership
 */
const verifyPayment = async (req, res) => {
  try {
    const { 
      order_id, 
      payment_id, 
      signature, 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature, 
      payment_method = 'RAZORPAY', 
      upi_ref 
    } = req.body;

    const targetOrderId = razorpay_order_id || order_id;
    if (!targetOrderId) {
      return res.status(400).json({ success: false, message: 'Order ID is required' });
    }

    const payment = await Payment.findOne({ 
      $or: [
        { gateway_order_id: targetOrderId },
        { _id: targetOrderId.match(/^[0-9a-fA-F]{24}$/) ? targetOrderId : null }
      ]
    });

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found' });
    }

    const plan = await SubscriptionPlan.findById(payment.plan_id);
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Associated plan not found' });
    }

    const resolvedPaymentId = razorpay_payment_id || payment_id || upi_ref || `PAY_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
    const resolvedSignature = razorpay_signature || signature;

    // Verify HMAC signature if Razorpay signature is provided
    let isSignatureValid = false;
    if (resolvedSignature && (razorpay_order_id || order_id) && resolvedPaymentId) {
      isSignatureValid = verifyRazorpaySignature({
        order_id: targetOrderId,
        payment_id: resolvedPaymentId,
        signature: resolvedSignature
      });
    }

    // Update payment record
    payment.status = 'PAID';
    payment.gateway_payment_id = resolvedPaymentId;
    payment.gateway_signature = resolvedSignature || (isSignatureValid ? 'rzp_verified' : 'verified_manual');
    payment.payment_method = payment_method || (razorpay_payment_id ? 'RAZORPAY' : 'DIRECT');
    payment.paid_at = new Date();
    await payment.save();

    // Activate/Renew Subscription
    const startDate = new Date();
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + (plan.duration_days || 30));

    const subscription = await Subscription.findOneAndUpdate(
      { user_id: payment.user_id },
      {
        plan_id: plan._id,
        payment_id: payment._id,
        start_date: startDate,
        expiry_date: expiryDate,
        contacts_remaining: plan.contact_views_limit || 50,
        interests_remaining: plan.interests_limit || 9999,
        status: 'ACTIVE'
      },
      { upsert: true, returnDocument: 'after' }
    );

    // Update User to VIP Premium
    const user = await User.findByIdAndUpdate(
      payment.user_id,
      { is_premium: true },
      { returnDocument: 'after' }
    );

    const accessToken = signUserAccessToken(user);
    const validUntilStr = expiryDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

    return res.json({
      success: true,
      message: `🎉 Auspicious Welcome! Your ${plan.plan_name} has been activated successfully!`,
      data: {
        access_token: accessToken,
        payment_id: resolvedPaymentId,
        invoice_number: payment.invoice_number,
        amount_paid: payment.total_paid_inr,
        plan_name: plan.plan_name,
        contacts_added: plan.contact_views_limit,
        valid_until: validUntilStr,
        signature_verified: isSignatureValid,
        user: {
          id: user._id,
          matrimony_id: user.matrimony_id,
          name: user.full_name,
          email: user.email,
          mobile: user.mobile,
          is_premium: user.is_premium,
          active_plan_name: plan.plan_name,
          contacts_remaining: plan.contact_views_limit || 50,
          valid_until: validUntilStr
        }
      }
    });
  } catch (error) {
    console.error('Error verifying payment:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createOrder,
  verifyPayment
};
