import { Router, Request, Response } from 'express';
import Customer from '../models/Customer';
import Delivery from '../models/Delivery';
import Payment from '../models/Payment';

const router = Router();

// GET /api/reports/monthly?month=4&year=2026 (month is 0-11)
router.get('/monthly', async (req: Request, res: Response) => {
  try {
    const monthQuery = req.query.month;
    const yearQuery = req.query.year;

    if (monthQuery === undefined || yearQuery === undefined) {
      return res.status(400).json({ message: 'Both month (0-11) and year parameters are required' });
    }

    const month = parseInt(monthQuery as string, 10);
    const year = parseInt(yearQuery as string, 10);

    if (isNaN(month) || month < 0 || month > 11 || isNaN(year)) {
      return res.status(400).json({ message: 'Invalid month or year parameters' });
    }

    // 1. Get all customers
    const customers = await Customer.find().sort({ name: 1 });

    // 2. Fetch deliveries for this month
    const monthStr = String(month + 1).padStart(2, '0');
    const datePrefix = `${year}-${monthStr}-`;
    const deliveries = await Delivery.find({
      date: { $regex: new RegExp(`^${datePrefix}`) }
    });

    // 3. Fetch payments for this month
    const payments = await Payment.find({ month, year });

    // Organize deliveries and payments by customerId
    const deliveryMap = new Map<string, typeof deliveries>();
    deliveries.forEach((d) => {
      const cid = d.customerId.toString();
      if (!deliveryMap.has(cid)) {
        deliveryMap.set(cid, []);
      }
      deliveryMap.get(cid)!.push(d);
    });

    const paymentMap = new Map<string, number>();
    payments.forEach((p) => {
      const cid = p.customerId.toString();
      const current = paymentMap.get(cid) || 0;
      paymentMap.set(cid, current + p.amountPaid);
    });

    // 4. Construct response
    const report = customers.map((customer) => {
      const cid = customer._id.toString();
      const customerDeliveries = deliveryMap.get(cid) || [];
      const customerPaymentsTotal = paymentMap.get(cid) || 0;

      let totalLitres = 0;
      let deliveredDays = 0;
      let skippedDays = 0;

      customerDeliveries.forEach((d) => {
        if (d.status === 'delivered') {
          totalLitres += d.quantity;
          deliveredDays++;
        } else {
          skippedDays++;
        }
      });

      const totalAmount = totalLitres * customer.pricePerLitre;
      const balance = totalAmount - customerPaymentsTotal;

      return {
        customer,
        deliveriesCount: customerDeliveries.length,
        deliveredDays,
        skippedDays,
        totalLitres,
        totalAmount,
        amountPaid: customerPaymentsTotal,
        balance,
        // Return sorted list of daily delivery detail for this customer this month
        deliveryLogs: customerDeliveries.map(d => ({
          date: d.date,
          quantity: d.quantity,
          status: d.status,
          notes: d.notes || ''
        })).sort((a, b) => a.date.localeCompare(b.date))
      };
    });

    res.json(report);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

// GET /api/reports/dashboard?date=YYYY-MM-DD
router.get('/dashboard', async (req: Request, res: Response) => {
  try {
    const { date } = req.query;
    if (!date || typeof date !== 'string') {
      return res.status(400).json({ message: 'Date parameter (YYYY-MM-DD) is required' });
    }

    // Today's summary
    const activeCustomers = await Customer.find({ isActive: true });
    const todayDeliveries = await Delivery.find({ date });

    const todayMap = new Map();
    todayDeliveries.forEach((d) => {
      todayMap.set(d.customerId.toString(), d);
    });

    let todayDeliveredLitres = 0;
    let todayDeliveredCount = 0;
    let todaySkippedCount = 0;
    let todayPendingCount = 0;

    activeCustomers.forEach((customer) => {
      const cid = customer._id.toString();
      const del = todayMap.get(cid);
      if (del) {
        if (del.status === 'delivered') {
          todayDeliveredLitres += del.quantity;
          todayDeliveredCount++;
        } else {
          todaySkippedCount++;
        }
      } else {
        todayPendingCount++;
      }
    });

    // Month summary (derived from the date's month and year)
    const dateObj = new Date(date);
    const month = dateObj.getMonth();
    const year = dateObj.getFullYear();

    const monthStr = String(month + 1).padStart(2, '0');
    const datePrefix = `${year}-${monthStr}-`;

    const monthlyDeliveries = await Delivery.find({
      date: { $regex: new RegExp(`^${datePrefix}`) }
    }).populate('customerId');

    const monthlyPayments = await Payment.find({ month, year });

    let monthlyTotalSales = 0;
    let monthlyTotalLitres = 0;

    monthlyDeliveries.forEach((d) => {
      if (d.status === 'delivered' && d.customerId) {
        // Safe cast to access customer rate
        const cust = d.customerId as any;
        const rate = cust.pricePerLitre || 60;
        monthlyTotalSales += d.quantity * rate;
        monthlyTotalLitres += d.quantity;
      }
    });

    const monthlyTotalPayments = monthlyPayments.reduce((sum, p) => sum + p.amountPaid, 0);
    const monthlyPendingBalance = monthlyTotalSales - monthlyTotalPayments;

    res.json({
      today: {
        date,
        totalCustomers: activeCustomers.length,
        deliveredLitres: todayDeliveredLitres,
        deliveredCount: todayDeliveredCount,
        skippedCount: todaySkippedCount,
        pendingCount: todayPendingCount
      },
      monthly: {
        month,
        year,
        totalLitres: monthlyTotalLitres,
        totalSales: monthlyTotalSales,
        totalPayments: monthlyTotalPayments,
        pendingBalance: monthlyPendingBalance
      }
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

export default router;
