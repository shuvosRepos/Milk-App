import React, { useEffect, useState } from 'react';
import { Users, Truck, Calendar, DollarSign, Activity, AlertCircle, CheckCircle, HelpCircle } from 'lucide-react';
import { DashboardStats, MONTHS } from '../../types.js';
import './index.scss';

interface DashboardProps {
  currentDateStr: string;
  onNavigateToTab: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ currentDateStr, onNavigateToTab }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/reports/dashboard?date=${currentDateStr}`);
        if (!response.ok) {
          throw new Error('Failed to fetch dashboard statistics');
        }
        const data = await response.json();
        setStats(data);
        setError(null);
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'Something went wrong');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, [currentDateStr]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading your dashboard analytics...</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="error-container">
        <AlertCircle size={48} className="error-icon" />
        <h3>Failed to load statistics</h3>
        <p>{error || 'Please make sure the backend server is running and MongoDB is connected.'}</p>
        <button className="btn btn-primary" onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  const { today, monthly } = stats;
  const paymentCollectionPercent = monthly.totalSales > 0 
    ? Math.round((monthly.totalPayments / monthly.totalSales) * 100) 
    : 0;

  return (
    <div className="dashboard-page animate-fade-in">
      <div className="welcome-section">
        <div>
          <h1>Milk Delivery Dashboard</h1>
          <p className="subtitle">Overview for today's deliveries and monthly billing calculations.</p>
        </div>
        <div className="date-badge">
          <Calendar size={18} />
          <span>{today.date}</span>
        </div>
      </div>

      {/* TODAY'S METRICS */}
      <h2 className="section-title">Today's Deliveries Log</h2>
      <div className="metrics-grid">
        <div className="metric-card" onClick={() => onNavigateToTab('customers')}>
          <div className="card-header">
            <span className="card-label">Active Customers</span>
            <Users className="card-icon icon-cyan" size={24} />
          </div>
          <div className="card-body">
            <span className="card-value">{today.totalCustomers}</span>
            <span className="card-desc">Total registered homes</span>
          </div>
        </div>

        <div className="metric-card" onClick={() => onNavigateToTab('deliveryLog')}>
          <div className="card-header">
            <span className="card-label">Milk Logged Today</span>
            <Truck className="card-icon icon-emerald" size={24} />
          </div>
          <div className="card-body">
            <span className="card-value">{today.deliveredLitres.toFixed(1)} L</span>
            <span className="card-desc">Volume delivered today</span>
          </div>
        </div>

        <div className="metric-card" onClick={() => onNavigateToTab('deliveryLog')}>
          <div className="card-header">
            <span className="card-label">Delivery Completion</span>
            <Activity className="card-icon icon-amber" size={24} />
          </div>
          <div className="card-body">
            <span className="card-value">
              {today.deliveredCount + today.skippedCount} / {today.totalCustomers}
            </span>
            <span className="card-desc">
              {today.pendingCount > 0 ? `${today.pendingCount} homes pending log` : 'All deliveries logged!'}
            </span>
          </div>
        </div>
      </div>

      <div className="delivery-status-bar">
        <div className="bar-segment delivered" style={{ width: `${(today.deliveredCount / (today.totalCustomers || 1)) * 100}%` }}>
          <span>{today.deliveredCount} Delivered</span>
        </div>
        <div className="bar-segment skipped" style={{ width: `${(today.skippedCount / (today.totalCustomers || 1)) * 100}%` }}>
          <span>{today.skippedCount} Skipped</span>
        </div>
        <div className="bar-segment pending" style={{ width: `${(today.pendingCount / (today.totalCustomers || 1)) * 100}%` }}>
          <span>{today.pendingCount} Pending</span>
        </div>
      </div>

      {/* MONTHLY SUMMARY METRICS */}
      <h2 className="section-title">
        Monthly Billing Calculations: <strong>{MONTHS[monthly.month]} {monthly.year}</strong>
      </h2>
      <div className="metrics-grid">
        <div className="metric-card" onClick={() => onNavigateToTab('showMonthCalculation')}>
          <div className="card-header">
            <span className="card-label">Total Milk Volume</span>
            <Truck className="card-icon icon-emerald" size={24} />
          </div>
          <div className="card-body">
            <span className="card-value">{monthly.totalLitres.toFixed(1)} L</span>
            <span className="card-desc">Total milk this month</span>
          </div>
        </div>

        <div className="metric-card" onClick={() => onNavigateToTab('showMonthCalculation')}>
          <div className="card-header">
            <span className="card-label">Total Month Sales</span>
            <DollarSign className="card-icon icon-cyan" size={24} />
          </div>
          <div className="card-body">
            <span className="card-value">₹{monthly.totalSales.toLocaleString()}</span>
            <span className="card-desc">Amount earned</span>
          </div>
        </div>

        <div className="metric-card" onClick={() => onNavigateToTab('showMonthCalculation')}>
          <div className="card-header">
            <span className="card-label">Pending Collection</span>
            <HelpCircle className="card-icon icon-amber" size={24} />
          </div>
          <div className="card-body">
            <span className="card-value text-accent">₹{monthly.pendingBalance.toLocaleString()}</span>
            <span className="card-desc">Uncollected balance</span>
          </div>
        </div>
      </div>

      {/* PAYMENT PROGRESS CARD */}
      <div className="progress-section-card">
        <div className="progress-details">
          <h3>Collection Progress</h3>
          <span className="percent-text">{paymentCollectionPercent}% Collected</span>
        </div>
        <div className="progress-bar-bg">
          <div className="progress-bar-fill" style={{ width: `${paymentCollectionPercent}%` }}></div>
        </div>
        <div className="progress-footer">
          <span>Collected: <strong>₹{monthly.totalPayments.toLocaleString()}</strong></span>
          <span>Target Sales: <strong>₹{monthly.totalSales.toLocaleString()}</strong></span>
        </div>
      </div>

      {/* QUICK WORKFLOW TIPS */}
      <div className="tips-panel">
        <h3>Quick Operations Guide</h3>
        <ul>
          <li>
            <CheckCircle size={16} />
            <span>Go to <strong>Delivery Log</strong> daily to tick off deliveries and adjust quantities.</span>
          </li>
          <li>
            <CheckCircle size={16} />
            <span>Ensure all customers are logged under the <strong>Customers</strong> tab with their correct milk rates.</span>
          </li>
          <li>
            <CheckCircle size={16} />
            <span>At the end of the month, go to <strong>Month Calculations</strong> to view summaries, input customer payments, and share summaries directly to WhatsApp.</span>
          </li>
        </ul>
      </div>
    </div>
  );
};
