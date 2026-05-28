import { Router, Request, Response } from 'express';
import Customer from '../models/Customer';

const router = Router();

// Get all customers
router.get('/', async (req: Request, res: Response) => {
  try {
    const { isActive } = req.query;
    const filter: any = {};
    if (isActive !== undefined) {
      filter.isActive = isActive === 'true';
    }
    const customers = await Customer.find(filter).sort({ name: 1 });
    res.json(customers);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

// Get a single customer
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    res.json(customer);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

// Create customer
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, phone, address, defaultQuantity, pricePerLitre, isActive } = req.body;
    const newCustomer = new Customer({
      name,
      phone,
      address,
      defaultQuantity,
      pricePerLitre,
      isActive: isActive !== undefined ? isActive : true
    });
    const saved = await newCustomer.save();
    res.status(201).json(saved);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Bad Request' });
  }
});

// Update customer
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { name, phone, address, defaultQuantity, pricePerLitre, isActive } = req.body;
    const updated = await Customer.findByIdAndUpdate(
      req.params.id,
      { name, phone, address, defaultQuantity, pricePerLitre, isActive },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    res.json(updated);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Bad Request' });
  }
});

// Delete customer
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const deleted = await Customer.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    // Note: In a production app, we might want to also delete their delivery logs/payments,
    // or just mark them inactive. We support simple deletion here.
    res.json({ message: 'Customer deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

export default router;
