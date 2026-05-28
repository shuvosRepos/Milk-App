import React, { useEffect, useState } from 'react';
import { CreditCard, Share2, Clipboard, MessageCircle, AlertCircle, CheckCircle, Search, HelpCircle } from 'lucide-react';
import { MonthlyReport, MONTHS } from '../../types.js';
import './index.scss';

export const ShowMonthCalculation: React.FC = () => {
  const [reports, setReports] = useState<MonthlyReport[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Payment Modal State
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [targetReport, setTargetReport] = useState<MonthlyReport | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // WhatsApp Share Modal State
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareText, setShareText] = useState('');
  const [targetPhone, setTargetPhone] = useState('');

  const fetchMonthlyReport = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/reports/monthly?month=${selectedMonth}&year=${selectedYear}`);
      if (!res.ok) {
        throw new Error('Failed to generate monthly calculations report');
      }
      const data = await res.json();
      setReports(data);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error occurred while loading report');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMonthlyReport();
  }, [selectedMonth, selectedYear]);

  // Open record payment modal
  const openPaymentModal = (report: MonthlyReport) => {
    setTargetReport(report);
    setPaymentAmount(report.balance > 0 ? report.balance.toString() : '');
    setPaymentNotes('');
    setPaymentDate(new Date().toISOString().split('T')[0]);
    setPaymentError(null);
    setIsPaymentModalOpen(true);
  };

  const handleSavePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentError(null);

    const amount = parseFloat(paymentAmount);
    if (!targetReport) return;
    if (isNaN(amount) || amount <= 0) {
      setPaymentError('Payment amount must be greater than 0');
      return;
    }

    try {
      const response = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: targetReport.customer._id,
          month: selectedMonth,
          year: selectedYear,
          amountPaid: amount,
          notes: paymentNotes.trim(),
          paymentDate
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || 'Failed to record payment');
      }

      setIsPaymentModalOpen(false);
      fetchMonthlyReport();
    } catch (err: any) {
      console.error(err);
      setPaymentError(err.message || 'Something went wrong');
    }
  };

  // Generate copyable text block for customer invoice
  const openShareModal = (report: MonthlyReport) => {
    const cust = report.customer;
    const monthName = MONTHS[selectedMonth];
    
    // Group logs to compile a summarized delivery log text
    let deliveryDetails = '';
    if (report.deliveryLogs && report.deliveryLogs.length > 0) {
      deliveryDetails = report.deliveryLogs
        .map(log => `- ${log.date.split('-')[2]}: ${log.quantity}L (${log.status === 'skipped' ? 'Skipped' : 'Delivered'})`)
        .join('\n');
    } else {
      deliveryDetails = `Recorded: ${report.deliveredDays} delivery days.`;
    }

    const text = `*MILK DELIVERY INVOICE - ${monthName.toUpperCase()} ${selectedYear}*\n\n` +
      `*Customer:* ${cust.name}\n` +
      `*Rate:* ₹${cust.pricePerLitre}/Litre\n\n` +
      `*Monthly Breakdown:*\n` +
      `Total Litres Delivered: ${report.totalLitres.toFixed(1)} L\n` +
      `Active Delivery Days: ${report.deliveredDays} days\n` +
      `Skipped Days: ${report.skippedDays} days\n\n` +
      `*Calculations:*\n` +
      `Total Cost: ₹${report.totalAmount.toLocaleString()}\n` +
      `Total Payments Made: ₹${report.amountPaid.toLocaleString()}\n` +
      `*Balance Outstanding: ₹${report.balance.toLocaleString()}*\n\n` +
      `Please clear the pending balance at your earliest convenience. Thank you!\n` +
      `- _Generated via MilkCalc App_`;

    setShareText(text);
    setTargetPhone(cust.phone || '');
    setTargetReport(report);
    setIsShareModalOpen(true);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareText);
    alert('Invoice summary copied to clipboard!');
  };

  const sendWhatsApp = () => {
    if (!targetReport) return;
    const sanitizedPhone = targetPhone.replace(/[^0-9]/g, '');
    
    // Check if phone number is valid
    if (sanitizedPhone.length < 8) {
      alert('Please make sure you have added a valid phone number (including country code) to the customer profile.');
      return;
    }

    const url = `https://wa.me/${sanitizedPhone}?text=${encodeURIComponent(shareText)}`;
    window.open(url, '_blank');
  };

  // Aggregates
  const totalVolume = reports.reduce((acc, curr) => acc + curr.totalLitres, 0);
  const totalSales = reports.reduce((acc, curr) => acc + curr.totalAmount, 0);
  const totalPayments = reports.reduce((acc, curr) => acc + curr.amountPaid, 0);
  const totalPending = reports.reduce((acc, curr) => acc + curr.balance, 0);

  const filteredReports = reports.filter((rep) =>
    rep.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (rep.customer.phone && rep.customer.phone.includes(searchQuery))
  );

  return (
    <div className="calculation-page animate-fade-in">
      <div className="page-header">
        <div>
          <h1>Monthly Calculations</h1>
          <p className="subtitle">Review delivery accounts, track collections, and dispatch customer summaries.</p>
        </div>

        {/* Date Month Selector */}
        <div className="date-selectors">
          <select 
            value={selectedMonth} 
            onChange={(e) => setSelectedMonth(parseInt(e.target.value, 10))}
            className="select-input"
          >
            {MONTHS.map((name, index) => (
              <option key={index} value={index}>{name}</option>
            ))}
          </select>

          <select 
            value={selectedYear} 
            onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
            className="select-input"
          >
            {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i).map((yr) => (
              <option key={yr} value={yr}>{yr}</option>
            ))}
          </select>
        </div>
      </div>

      {/* OVERALL METRIC SUMMARY CARDS */}
      <div className="overall-summary-grid">
        <div className="summary-card">
          <span className="card-label">Volume Delivered</span>
          <span className="card-val">{totalVolume.toFixed(1)} L</span>
        </div>
        <div className="summary-card">
          <span className="card-label">Gross Billing</span>
          <span className="card-val">₹{totalSales.toLocaleString()}</span>
        </div>
        <div className="summary-card text-emerald">
          <span className="card-label text-emerald">Payments Collected</span>
          <span className="card-val">₹{totalPayments.toLocaleString()}</span>
        </div>
        <div className="summary-card text-amber">
          <span className="card-label text-amber">Outstanding Collections</span>
          <span className="card-val">₹{totalPending.toLocaleString()}</span>
        </div>
      </div>

      {/* SEARCH BAR */}
      <div className="search-bar-row">
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Search customer report..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {error && (
        <div className="error-card">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Compiling monthly calculation calculations...</p>
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="empty-state">
          <AlertCircle size={40} className="empty-icon" />
          <p>No monthly calculation records found for the selected options.</p>
        </div>
      ) : (
        /* CALCULATION GRID */
        <div className="report-table-container">
          <table className="report-table">
            <thead>
              <tr>
                <th>Customer Name</th>
                <th>Rate (₹/L)</th>
                <th>Volume (L)</th>
                <th>Days (D/S)</th>
                <th>Total Cost</th>
                <th>Paid</th>
                <th>Outstanding</th>
                <th className="actions-header">Quick Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.map((rep) => {
                const isPaid = rep.balance <= 0;
                return (
                  <tr key={rep.customer._id} className={isPaid ? 'row-paid-complete' : ''}>
                    {/* CUSTOMER */}
                    <td className="td-name">
                      <div className="cust-detail">
                        <span className="name">{rep.customer.name}</span>
                        {rep.customer.phone && <span className="phone">{rep.customer.phone}</span>}
                      </div>
                    </td>

                    {/* PRICE RATE */}
                    <td>₹{rep.customer.pricePerLitre}/L</td>

                    {/* LITRES */}
                    <td className="font-bold">{rep.totalLitres.toFixed(1)} L</td>

                    {/* DELIVERED / SKIPPED DAYS */}
                    <td>
                      <span className="days-badge text-emerald">{rep.deliveredDays}d</span>
                      <span className="days-separator">/</span>
                      <span className="days-badge text-danger">{rep.skippedDays}s</span>
                    </td>

                    {/* BILL AMOUNT */}
                    <td className="font-bold">₹{rep.totalAmount.toLocaleString()}</td>

                    {/* PAID */}
                    <td className="text-emerald">₹{rep.amountPaid.toLocaleString()}</td>

                    {/* PENDING BALANCE */}
                    <td>
                      <span className={`balance-badge ${isPaid ? 'paid' : 'pending'}`}>
                        ₹{rep.balance.toLocaleString()}
                      </span>
                    </td>

                    {/* ACTIONS */}
                    <td className="td-actions">
                      <button
                        className="btn btn-secondary action-btn-table"
                        onClick={() => openPaymentModal(rep)}
                        title="Record Payment"
                      >
                        <CreditCard size={14} />
                        Pay
                      </button>
                      <button
                        className="btn btn-secondary action-btn-table"
                        onClick={() => openShareModal(rep)}
                        title="Share Summary via WhatsApp"
                      >
                        <Share2 size={14} />
                        Share
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* RECORD PAYMENT MODAL */}
      {isPaymentModalOpen && targetReport && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <div className="modal-header">
              <h2>Record Payment</h2>
              <button className="close-btn" onClick={() => setIsPaymentModalOpen(false)}>×</button>
            </div>

            <form onSubmit={handleSavePayment} className="modal-form">
              {paymentError && (
                <div className="form-error">
                  <AlertCircle size={16} />
                  <span>{paymentError}</span>
                </div>
              )}

              <div className="payment-summary-block">
                <div>
                  <span className="label">Customer</span>
                  <span className="value">{targetReport.customer.name}</span>
                </div>
                <div>
                  <span className="label">Outstanding Bill</span>
                  <span className="value text-accent">₹{targetReport.balance.toLocaleString()}</span>
                </div>
              </div>

              <div className="form-group">
                <label>Amount Paid (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Payment Date</label>
                <input
                  type="date"
                  required
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Notes / Memo</label>
                <input
                  type="text"
                  placeholder="e.g. Cash, GPay, Bank Transfer"
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setIsPaymentModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SHARE INVOICE MODAL */}
      {isShareModalOpen && targetReport && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <div className="modal-header">
              <h2>Share Monthly Invoice</h2>
              <button className="close-btn" onClick={() => setIsShareModalOpen(false)}>×</button>
            </div>

            <div className="modal-body modal-form">
              <div className="form-group">
                <label>Recipient WhatsApp Number (with country code)</label>
                <input
                  type="tel"
                  placeholder="e.g. 919876543210"
                  value={targetPhone}
                  onChange={(e) => setTargetPhone(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Message Content</label>
                <textarea
                  className="share-textarea"
                  rows={12}
                  readOnly
                  value={shareText}
                />
              </div>

              <div className="modal-actions-share">
                <button className="btn btn-secondary" onClick={copyToClipboard}>
                  <Clipboard size={16} />
                  Copy Text
                </button>
                <button className="btn btn-primary" onClick={sendWhatsApp}>
                  <MessageCircle size={16} />
                  Send WhatsApp
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
