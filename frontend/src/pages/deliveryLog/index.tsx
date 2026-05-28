import React, { useEffect, useState } from 'react';
import { Calendar as CalendarIcon, Check, ChevronLeft, ChevronRight, Save, Trash2, Edit2, AlertCircle } from 'lucide-react';
import { MergedDelivery, Delivery } from '../../types.js';
import './index.scss';

interface DeliveryLogProps {
  currentDateStr: string;
  onDateChange: (dateStr: string) => void;
}

export const DeliveryLog: React.FC<DeliveryLogProps> = ({ currentDateStr, onDateChange }) => {
  const [logItems, setLogItems] = useState<MergedDelivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [dirtyIds, setDirtyIds] = useState<Set<string>>(new Set());

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/deliveries?date=${currentDateStr}`);
      if (!response.ok) {
        throw new Error('Failed to fetch delivery logs');
      }
      const data = await response.json();
      setLogItems(data);
      setDirtyIds(new Set());
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error fetching delivery data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [currentDateStr]);

  // Adjust date by adding/subtracting days
  const adjustDate = (daysOffset: number) => {
    const d = new Date(currentDateStr);
    d.setDate(d.getDate() + daysOffset);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    onDateChange(`${yyyy}-${mm}-${dd}`);
  };

  // Handle single quantity adjustment
  const handleQtyChange = (customerId: string, newQty: number) => {
    const sanitizedQty = Math.max(0, parseFloat(newQty.toFixed(2)) || 0);
    setLogItems((prev) =>
      prev.map((item) => {
        if (item.customer._id === customerId) {
          return {
            ...item,
            delivery: {
              ...item.delivery,
              quantity: sanitizedQty,
              // If quantity is adjusted to > 0, make sure status is 'delivered'
              status: sanitizedQty > 0 ? 'delivered' : 'skipped'
            }
          };
        }
        return item;
      })
    );
    setDirtyIds((prev) => {
      const copy = new Set(prev);
      copy.add(customerId);
      return copy;
    });
  };

  // Toggle delivery status (delivered vs skipped)
  const handleStatusToggle = (customerId: string, status: 'delivered' | 'skipped') => {
    setLogItems((prev) =>
      prev.map((item) => {
        if (item.customer._id === customerId) {
          const qty = status === 'skipped' ? 0 : (item.delivery.quantity || item.customer.defaultQuantity || 1);
          return {
            ...item,
            delivery: {
              ...item.delivery,
              status,
              quantity: qty
            }
          };
        }
        return item;
      })
    );
    setDirtyIds((prev) => {
      const copy = new Set(prev);
      copy.add(customerId);
      return copy;
    });
  };

  // Update notes for a customer delivery
  const handleNotesChange = (customerId: string, notes: string) => {
    setLogItems((prev) =>
      prev.map((item) => {
        if (item.customer._id === customerId) {
          return {
            ...item,
            delivery: {
              ...item.delivery,
              notes
            }
          };
        }
        return item;
      })
    );
    setDirtyIds((prev) => {
      const copy = new Set(prev);
      copy.add(customerId);
      return copy;
    });
  };

  // Quick Action: Pre-populate everyone with their default quantity
  const handleMarkAllDefault = () => {
    setLogItems((prev) =>
      prev.map((item) => {
        // Set quantity to default, status to delivered
        return {
          ...item,
          delivery: {
            ...item.delivery,
            quantity: item.customer.defaultQuantity,
            status: 'delivered'
          }
        };
      })
    );
    // Mark all as dirty so they can be saved
    const allIds = logItems.map((item) => item.customer._id);
    setDirtyIds(new Set(allIds));
    setSuccessMsg('Applied default quantities to all active customers. Click "Save daily Log" to commit.');
    setTimeout(() => setSuccessMsg(null), 5000);
  };

  // Save all changed deliveries
  const handleSaveLogs = async () => {
    try {
      setSaving(true);
      setError(null);

      // Send all deliveries (not just dirty ones, to ensure we persist the page state)
      const deliveriesToSave = logItems.map((item) => ({
        customerId: item.customer._id,
        quantity: item.delivery.quantity,
        status: item.delivery.status,
        notes: item.delivery.notes
      }));

      const response = await fetch('/api/deliveries/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: currentDateStr,
          deliveries: deliveriesToSave
        })
      });

      if (!response.ok) {
        throw new Error('Failed to save daily delivery logs');
      }

      setDirtyIds(new Set());
      setSuccessMsg('Daily delivery log saved successfully!');
      
      // Re-fetch to load saved IDs and metadata
      await fetchLogs();

      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error saving logs');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading delivery log sheet...</p>
      </div>
    );
  }

  return (
    <div className="delivery-log-page animate-fade-in">
      <div className="log-header">
        <div>
          <h1>Daily Delivery Log</h1>
          <p className="subtitle">Tick off delivered milk volume for each household.</p>
        </div>

        {/* Date Selector Navigation */}
        <div className="date-navigator">
          <button className="btn btn-secondary nav-btn" onClick={() => adjustDate(-1)}>
            <ChevronLeft size={18} />
          </button>
          <div className="date-input-wrapper">
            <CalendarIcon size={16} className="calendar-icon" />
            <input
              type="date"
              value={currentDateStr}
              onChange={(e) => onDateChange(e.target.value)}
              className="date-input"
            />
          </div>
          <button className="btn btn-secondary nav-btn" onClick={() => adjustDate(1)}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* SUCCESS / ERROR NOTIFICATIONS */}
      {successMsg && (
        <div className="notification success-toast">
          <Check size={18} />
          <span>{successMsg}</span>
        </div>
      )}
      {error && (
        <div className="notification error-toast">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* QUICK ACTIONS BAR */}
      <div className="actions-bar">
        <button className="btn btn-secondary" onClick={handleMarkAllDefault}>
          Set Default Quantities
        </button>
        <button
          className="btn btn-primary"
          onClick={handleSaveLogs}
          disabled={saving || dirtyIds.size === 0}
        >
          <Save size={16} />
          {saving ? 'Saving...' : `Save Daily Log (${dirtyIds.size} unsaved)`}
        </button>
      </div>

      {logItems.length === 0 ? (
        <div className="empty-state-card">
          <AlertCircle size={48} className="empty-icon" />
          <h3>No Active Customers</h3>
          <p>Please register active customers first under the "Customers" tab to log deliveries.</p>
        </div>
      ) : (
        /* LOG TABLE / GRID */
        <div className="log-table-container">
          <table className="log-table">
            <thead>
              <tr>
                <th className="th-customer">Customer Details</th>
                <th className="th-status">Delivery Status</th>
                <th className="th-quantity">Delivered (Litres)</th>
                <th className="th-notes">Notes</th>
              </tr>
            </thead>
            <tbody>
              {logItems.map(({ customer, delivery }) => {
                const isDirty = dirtyIds.has(customer._id);
                const isSkipped = delivery.status === 'skipped';

                return (
                  <tr key={customer._id} className={`${isSkipped ? 'row-skipped' : ''} ${isDirty ? 'row-dirty' : ''}`}>
                    {/* CUSTOMER DETAILS */}
                    <td className="td-customer">
                      <div className="cust-info">
                        <div className="name-wrapper">
                          <span className="cust-name">{customer.name}</span>
                          {isDirty && <span className="dirty-indicator" title="Unsaved changes"></span>}
                        </div>
                        <span className="cust-meta">
                          Rate: ₹{customer.pricePerLitre}/L • Default: {customer.defaultQuantity}L
                        </span>
                        {customer.address && <span className="cust-address">{customer.address}</span>}
                      </div>
                    </td>

                    {/* STATUS BUTTONS */}
                    <td className="td-status">
                      <div className="status-toggle-group">
                        <button
                          type="button"
                          className={`toggle-btn toggle-delivered ${!isSkipped ? 'active' : ''}`}
                          onClick={() => handleStatusToggle(customer._id, 'delivered')}
                        >
                          Delivered
                        </button>
                        <button
                          type="button"
                          className={`toggle-btn toggle-skipped ${isSkipped ? 'active' : ''}`}
                          onClick={() => handleStatusToggle(customer._id, 'skipped')}
                        >
                          Skipped
                        </button>
                      </div>
                    </td>

                    {/* QUANTITY CONTROL */}
                    <td className="td-quantity">
                      <div className="qty-control-wrapper">
                        <fieldset className="qty-adjust-buttons" disabled={isSkipped}>
                          <button
                            type="button"
                            className="qty-btn"
                            onClick={() => handleQtyChange(customer._id, delivery.quantity - 0.5)}
                          >
                            -0.5
                          </button>
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            className="qty-input"
                            value={delivery.quantity === 0 && isSkipped ? '' : delivery.quantity}
                            placeholder={isSkipped ? '0' : '0.0'}
                            onChange={(e) => handleQtyChange(customer._id, parseFloat(e.target.value) || 0)}
                          />
                          <button
                            type="button"
                            className="qty-btn"
                            onClick={() => handleQtyChange(customer._id, delivery.quantity + 0.5)}
                          >
                            +0.5
                          </button>
                        </fieldset>
                        <span className="unit-label">Litres</span>
                      </div>
                    </td>

                    {/* NOTES */}
                    <td className="td-notes">
                      <div className="notes-input-wrapper">
                        <Edit2 size={12} className="notes-icon" />
                        <input
                          type="text"
                          className="notes-input"
                          placeholder="e.g. Morning delivery delayed..."
                          value={delivery.notes || ''}
                          onChange={(e) => handleNotesChange(customer._id, e.target.value)}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
