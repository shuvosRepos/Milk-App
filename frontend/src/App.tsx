import React, { useState } from 'react';
import { LayoutDashboard, Truck, Users, Receipt, Milk } from 'lucide-react';
import { Dashboard } from './pages/dashboard/index.tsx';
import { DeliveryLog } from './pages/deliveryLog/index.tsx';
import { Customers } from './pages/customers/index.tsx';
import { ShowMonthCalculation } from './pages/showMonthCalculation/index.tsx';
import './App.scss';

// Safe helper to get local YYYY-MM-DD date representation
const getLocalDateString = (d: Date = new Date()) => {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [currentDateStr, setCurrentDateStr] = useState<string>(getLocalDateString());

  const handleNavigateToTab = (tabName: string) => {
    setActiveTab(tabName);
  };

  const renderActivePage = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            currentDateStr={currentDateStr} 
            onNavigateToTab={handleNavigateToTab} 
          />
        );
      case 'deliveryLog':
        return (
          <DeliveryLog 
            currentDateStr={currentDateStr} 
            onDateChange={setCurrentDateStr} 
          />
        );
      case 'customers':
        return <Customers />;
      case 'showMonthCalculation':
        return <ShowMonthCalculation />;
      default:
        return (
          <Dashboard 
            currentDateStr={currentDateStr} 
            onNavigateToTab={handleNavigateToTab} 
          />
        );
    }
  };

  return (
    <div className="app-container">
      {/* SIDEBAR OR TOP NAVIGATION */}
      <header className="app-header">
        <div className="logo-section">
          <div className="logo-icon-bg">
            <Milk className="logo-icon" size={24} />
          </div>
          <span className="logo-text">MilkCalc</span>
        </div>

        <nav className="nav-links">
          <button
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </button>
          <button
            className={`nav-item ${activeTab === 'deliveryLog' ? 'active' : ''}`}
            onClick={() => setActiveTab('deliveryLog')}
          >
            <Truck size={18} />
            <span>Delivery Log</span>
          </button>
          <button
            className={`nav-item ${activeTab === 'customers' ? 'active' : ''}`}
            onClick={() => setActiveTab('customers')}
          >
            <Users size={18} />
            <span>Customers</span>
          </button>
          <button
            className={`nav-item ${activeTab === 'showMonthCalculation' ? 'active' : ''}`}
            onClick={() => setActiveTab('showMonthCalculation')}
          >
            <Receipt size={18} />
            <span>Month Calculations</span>
          </button>
        </nav>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="main-content">
        {renderActivePage()}
      </main>

      {/* FOOTER */}
      <footer className="app-footer">
        <p>© {new Date().getFullYear()} MilkCalc Delivery Manager. Designed for home-to-home distribution tracking.</p>
      </footer>
    </div>
  );
};

export default App;
