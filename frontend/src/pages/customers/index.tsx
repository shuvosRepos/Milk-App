import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit2, Trash2, ToggleLeft, ToggleRight, Phone, MapPin, X, AlertCircle } from 'lucide-react';
import { Customer } from '../../types.js';
import './index.scss';

export const Customers: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [filterActive, setFilterActive] = useState<'all' | 'active' | 'inactive'>('active');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formDefaultQty, setFormDefaultQty] = useState('1.0');
  const [formPrice, setFormPrice] = useState('60');
  const [formIsActive, setFormIsActive] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/customers');
      if (!res.ok) throw new Error('Failed to fetch customers list');
      const data = await res.json();
      setCustomers(data);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error fetching customers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const openAddModal = () => {
    setEditingCustomer(null);
    setFormName('');
    setFormPhone('');
    setFormAddress('');
    setFormDefaultQty('1.0');
    setFormPrice('60');
    setFormIsActive(true);
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (cust: Customer) => {
    setEditingCustomer(cust);
    setFormName(cust.name);
    setFormPhone(cust.phone || '');
    setFormAddress(cust.address || '');
    setFormDefaultQty(cust.defaultQuantity.toString());
    setFormPrice(cust.pricePerLitre.toString());
    setFormIsActive(cust.isActive);
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSaveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const name = formName.trim();
    const phone = formPhone.trim();
    const address = formAddress.trim();
    const defaultQuantity = parseFloat(formDefaultQty);
    const pricePerLitre = parseFloat(formPrice);

    if (!name) {
      setFormError('Customer name is required');
      return;
    }
    if (isNaN(defaultQuantity) || defaultQuantity < 0) {
      setFormError('Default quantity must be a positive number');
      return;
    }
    if (isNaN(pricePerLitre) || pricePerLitre < 0) {
      setFormError('Price per Litre must be a positive number');
      return;
    }

    try {
      const url = editingCustomer ? `/api/customers/${editingCustomer._id}` : '/api/customers';
      const method = editingCustomer ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          address,
          defaultQuantity,
          pricePerLitre,
          isActive: formIsActive
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || 'Failed to save customer');
      }

      setIsModalOpen(false);
      fetchCustomers();
    } catch (err: any) {
      console.error(err);
      setFormError(err.message || 'Error occurred while saving');
    }
  };

  const handleToggleStatus = async (cust: Customer) => {
    try {
      const response = await fetch(`/api/customers/${cust._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...cust,
          isActive: !cust.isActive
        })
      });

      if (!response.ok) throw new Error('Failed to update status');
      fetchCustomers();
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Error updating status');
    }
  };

  const handleDeleteCustomer = async (id: string) => {
    if (!window.confirm('Are you sure you want to permanently delete this customer? All calculation records remain unchanged, but they will be removed from daily delivery rolls.')) {
      return;
    }

    try {
      const response = await fetch(`/api/customers/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete customer');
      fetchCustomers();
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Error deleting customer');
    }
  };

  // Filtered List
  const filteredCustomers = customers.filter((cust) => {
    const matchesSearch = cust.name.toLowerCase().includes(search.toLowerCase()) || 
      (cust.phone && cust.phone.includes(search)) ||
      (cust.address && cust.address.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus = filterActive === 'all' 
      ? true 
      : filterActive === 'active' 
        ? cust.isActive 
        : !cust.isActive;

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading customers repository...</p>
      </div>
    );
  }

  return (
    <div className="customers-page animate-fade-in">
      <div className="page-header">
        <div>
          <h1>Customer Base</h1>
          <p className="subtitle">Manage customer directory, pricing rates, and milk requirements.</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={16} />
          Add Customer
        </button>
      </div>

      {/* FILTER & SEARCH ROW */}
      <div className="filter-row">
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Search by name, phone or address..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="status-filters">
          <button
            className={`filter-btn ${filterActive === 'active' ? 'active' : ''}`}
            onClick={() => setFilterActive('active')}
          >
            Active
          </button>
          <button
            className={`filter-btn ${filterActive === 'inactive' ? 'active' : ''}`}
            onClick={() => setFilterActive('inactive')}
          >
            Inactive
          </button>
          <button
            className={`filter-btn ${filterActive === 'all' ? 'active' : ''}`}
            onClick={() => setFilterActive('all')}
          >
            All
          </button>
        </div>
      </div>

      {error && (
        <div className="error-card">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* CUSTOMER GRID */}
      {filteredCustomers.length === 0 ? (
        <div className="empty-state">
          <AlertCircle size={40} className="empty-icon" />
          <p>No customers found matching filters. Let's add a customer!</p>
        </div>
      ) : (
        <div className="customer-grid">
          {filteredCustomers.map((cust) => (
            <div key={cust._id} className={`customer-card ${!cust.isActive ? 'card-inactive' : ''}`}>
              <div className="card-top">
                <div>
                  <h3 className="cust-name">{cust.name}</h3>
                  <span className={`status-pill ${cust.isActive ? 'active' : 'inactive'}`}>
                    {cust.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="actions">
                  <button className="action-btn" onClick={() => openEditModal(cust)} title="Edit Details">
                    <Edit2 size={14} />
                  </button>
                  <button className="action-btn delete" onClick={() => handleDeleteCustomer(cust._id)} title="Delete Customer">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="card-details">
                {cust.phone && (
                  <div className="detail-item">
                    <Phone size={14} />
                    <span>{cust.phone}</span>
                  </div>
                )}
                {cust.address && (
                  <div className="detail-item">
                    <MapPin size={14} />
                    <span>{cust.address}</span>
                  </div>
                )}
              </div>

              <div className="card-footer">
                <div className="footer-stat">
                  <span className="stat-label">Daily Default</span>
                  <span className="stat-val">{cust.defaultQuantity} L</span>
                </div>
                <div className="footer-stat">
                  <span className="stat-label">Price per Litre</span>
                  <span className="stat-val">₹{cust.pricePerLitre}/L</span>
                </div>
                <button 
                  className="toggle-status-btn"
                  onClick={() => handleToggleStatus(cust)}
                  title={cust.isActive ? 'Deactivate Customer' : 'Activate Customer'}
                >
                  {cust.isActive ? <ToggleRight size={24} className="icon-active" /> : <ToggleLeft size={24} className="icon-inactive" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ADD / EDIT MODAL */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <div className="modal-header">
              <h2>{editingCustomer ? 'Modify Customer Profile' : 'Register New Customer'}</h2>
              <button className="close-btn" onClick={() => setIsModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveCustomer} className="modal-form">
              {formError && (
                <div className="form-error">
                  <AlertCircle size={16} />
                  <span>{formError}</span>
                </div>
              )}

              <div className="form-group">
                <label>Customer Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Shuvendu Roy"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  placeholder="e.g. +91 9876543210"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Delivery Address</label>
                <textarea
                  placeholder="e.g. Flat 302, Green Valley Apartments"
                  rows={2}
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Default Daily Quantity (Litres)</label>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    required
                    value={formDefaultQty}
                    onChange={(e) => setFormDefaultQty(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>Price Rate (₹ per Litre)</label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group-checkbox">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formIsActive}
                  onChange={(e) => setFormIsActive(e.target.checked)}
                />
                <label htmlFor="isActive">Mark Customer as Active (Visible on Delivery Rolls)</label>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
