const Payment = require('../../models/Payment');
const { successResponse, errorResponse } = require('../../utils/response');

/**
 * GET /api/admin/payments
 * Fetch all membership payment transactions with user and plan details
 */
const getPayments = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 50 } = req.query;
    const query = {};

    if (status && status !== 'ALL') {
      query.status = status.toUpperCase();
    }

    if (search) {
      query.$or = [
        { invoice_number: { $regex: search, $options: 'i' } },
        { gateway_order_id: { $regex: search, $options: 'i' } },
        { gateway_payment_id: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [payments, total, totalRevenueResult, paidCount] = await Promise.all([
      Payment.find(query)
        .populate('user_id', 'matrimony_id full_name email mobile is_premium')
        .populate('plan_id', 'plan_name plan_code price_inr duration_days contact_views_limit')
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Payment.countDocuments(query),
      Payment.aggregate([
        { $match: { status: 'PAID' } },
        { $group: { _id: null, total: { $sum: '$total_paid_inr' } } }
      ]),
      Payment.countDocuments({ status: 'PAID' })
    ]);

    const totalRevenue = totalRevenueResult.length > 0 ? totalRevenueResult[0].total : 0;

    return successResponse(res, 'Payment transactions fetched successfully', payments, {
      total,
      paid_count: paidCount,
      total_revenue_inr: totalRevenue,
      page: Number(page),
      limit: Number(limit),
      pages: Math.ceil(total / Number(limit)) || 1
    });
  } catch (error) {
    console.error('Error fetching admin payments:', error);
    return errorResponse(res, error.message, 'SERVER_ERROR', 500);
  }
};

module.exports = {
  getPayments
};
