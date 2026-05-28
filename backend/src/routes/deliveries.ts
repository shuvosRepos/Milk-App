import { Router, Request, Response } from 'express';
import Delivery from '../models/Delivery';
import Customer from '../models/Customer';

const router = Router();

// Get deliveries for a specific date (merged with all active customers)
router.get('/', async (req: Request, res: Response) => {
  try {
    const { date } = req.query;
    if (!date || typeof date !== 'string') {
      return res.status(400).json({ message: 'Date parameter (YYYY-MM-DD) is required' });
    }

    // 1. Get all active customers
    const activeCustomers = await Customer.find({ isActive: true }).sort({ name: 1 });

    // 2. Get existing delivery logs for this date
    const existingDeliveries = await Delivery.find({ date });

    // Create a map for easy lookup
    const deliveryMap = new Map();
    existingDeliveries.forEach((d) => {
      deliveryMap.set(d.customerId.toString(), d);
    });

    // 3. Merge: If a delivery exists, use it. Otherwise, create a default mock delivery.
    const mergedList = activeCustomers.map((customer) => {
      const customerIdStr = customer._id.toString();
      const existing = deliveryMap.get(customerIdStr);

      if (existing) {
        return {
          customer,
          delivery: {
            _id: existing._id,
            customerId: existing.customerId,
            date: existing.date,
            quantity: existing.quantity,
            status: existing.status,
            notes: existing.notes || '',
            isSaved: true
          }
        };
      } else {
        return {
          customer,
          delivery: {
            customerId: customer._id,
            date: date,
            quantity: customer.defaultQuantity,
            status: 'delivered',
            notes: '',
            isSaved: false
          }
        };
      }
    });

    res.json(mergedList);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

// Bulk upsert delivery logs for a date
router.post('/bulk', async (req: Request, res: Response) => {
  try {
    const { date, deliveries } = req.body;
    if (!date || !Array.isArray(deliveries)) {
      return res.status(400).json({ message: 'Invalid data format. "date" and "deliveries" array are required.' });
    }

    const bulkOps = deliveries.map((d: any) => {
      return {
        updateOne: {
          filter: { customerId: d.customerId, date: date },
          update: {
            $set: {
              quantity: d.quantity,
              status: d.status,
              notes: d.notes || ''
            }
          },
          upsert: true
        }
      };
    });

    if (bulkOps.length > 0) {
      await Delivery.bulkWrite(bulkOps);
    }

    res.json({ message: 'Deliveries updated successfully', count: bulkOps.length });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

export default router;
