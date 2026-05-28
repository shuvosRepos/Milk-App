import { Router, Request, Response } from 'express';
import Payment from '../models/Payment';

const router = Router();

// Get payments with filters
router.get('/', async (req: Request, res: Response) => {
  try {
    const { customerId, month, year } = req.query;
    const filter: any = {};

    if (customerId) filter.customerId = customerId;
    if (month !== undefined) filter.month = parseInt(month as string, 10);
    if (year !== undefined) filter.year = parseInt(year as string, 10);

    const payments = await Payment.find(filter)
      .populate('customerId', 'name')
      .sort({ paymentDate: -1 });

    res.json(payments);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

// Record a payment
router.post('/', async (req: Request, res: Response) => {
  try {
    const { customerId, month, year, amountPaid, notes, paymentDate } = req.body;
    
    if (!customerId || month === undefined || !year || amountPaid === undefined) {
      return res.status(400).json({ message: 'customerId, month, year, and amountPaid are required' });
    }

    const newPayment = new Payment({
      customerId,
      month: parseInt(month, 10),
      year: parseInt(year, 10),
      amountPaid: parseFloat(amountPaid),
      notes,
      paymentDate: paymentDate ? new Date(paymentDate) : new Date()
    });

    const saved = await newPayment.save();
    const populated = await saved.populate('customerId', 'name');
    res.status(201).json(populated);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Bad Request' });
  }
});

// Delete a payment record
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const deleted = await Payment.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Payment record not found' });
    }
    res.json({ message: 'Payment record deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

export default router;
