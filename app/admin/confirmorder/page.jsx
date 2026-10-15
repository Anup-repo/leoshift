'use client';

import { useState, useEffect, useCallback } from 'react';

const STATUS_LABELS = {
  pending: { label: 'Pending', color: '#f59e0b' },
  confirmed: { label: 'Confirmed', color: '#3b82f6' },
  completed: { label: 'Completed', color: '#22c55e' },
};

const TYPE_LABELS = {
  home: 'Home Shifting',
  office: 'Office Relocation',
  vehicle: 'Vehicle Transport',
  intercity: 'Intercity Shifting',
};

const SIZE_LABELS = {
  '1bhk': '1 BHK',
  '2bhk': '2 BHK',
  '3bhk+': '3 BHK+',
  villa: 'Villa / Duplex',
};

export default function AdminConfirmOrderPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [editData, setEditData] = useState({});
  const [editItems, setEditItems] = useState({});
  const [editBilling, setEditBilling] = useState({});
  const [saving, setSaving] = useState(false);
  const [sendingQuotation, setSendingQuotation] = useState(false);
  const [completingOrder, setCompletingOrder] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [toast, setToast] = useState(null);
  const [filter, setFilter] = useState('all');

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/orders');
      const data = await res.json();
      setOrders(data);
    } catch {
      showToast('Failed to load orders', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const openOrder = (order) => {
    setSelectedId(order.id);
    setEditData({
      adminPickup: order.adminPickup || order.pickup || '',
      adminDrop: order.adminDrop || order.drop || '',
      adminDate: order.adminDate || order.movingDate || '',
      finalPrice: order.finalPrice ?? '',
      adminNotes: order.adminNotes || '',
    });
    // Deep-clone itemDetails so edits don't mutate the order in state
    setEditItems(JSON.parse(JSON.stringify(order.itemDetails || {})));
    setEditBilling(JSON.parse(JSON.stringify(order.billingDetails || {})));
  };

  const closeOrder = () => {
    setSelectedId(null);
    setEditData({});
    setEditItems({});
    setEditBilling({});
  };

  const updateBilling = (field, value) => setEditBilling((prev) => ({ ...prev, [field]: value }));
  const updateCharge = (field, value) =>
    setEditBilling((prev) => ({ ...prev, charges: { ...prev.charges, [field]: value } }));

  // Item editing helpers
  const updateEditItem = (section, id, key, value) => {
    setEditItems((prev) => ({
      ...prev,
      [section]: prev[section].map((item) =>
        item.id === id ? { ...item, [key]: value } : item
      ),
    }));
  };

  const addEditItem = (section) => {
    setEditItems((prev) => {
      const list = prev[section] || [];
      const nextId = list.length ? Math.max(...list.map((i) => i.id)) + 1 : 1;
      return {
        ...prev,
        [section]: [...list, { id: nextId, name: '', feature: '', quantity: 1, unitPrice: 0 }],
      };
    });
  };

  const removeEditItem = (section, id) => {
    setEditItems((prev) => ({
      ...prev,
      [section]: prev[section].filter((item) => item.id !== id),
    }));
  };

  const calcEditTotal = () =>
    Object.values(editItems).flat().reduce((sum, item) => {
      return sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
    }, 0);

  const selectedOrder = orders.find((o) => o.id === selectedId);

  const handleSave = async (extraFields = {}) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/orders/${selectedId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...editData, itemDetails: editItems, billingDetails: editBilling, ...extraFields }),
      });
      if (!res.ok) throw new Error();
      const updated = await res.json();
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
      showToast('Order updated successfully');
    } catch {
      showToast('Failed to save changes', 'error');
    } finally {
      setSaving(false);
    }
  };

  const describeDelivery = (data) => {
    const channels = [];
    if (data.email?.success) channels.push('email');
    if (data.whatsapp?.success) channels.push('WhatsApp');
    if (channels.length === 0) return 'but delivery to the customer failed — check email/WhatsApp configuration.';
    return `and sent to the customer via ${channels.join(' and ')}.`;
  };

  const handleSendQuotation = async () => {
    // First save any pending edits
    await handleSave();
    setSendingQuotation(true);
    try {
      const res = await fetch(`/api/orders/${selectedId}/quotation`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Send failed');
      setOrders((prev) => prev.map((o) => (o.id === data.order.id ? data.order : o)));
      const delivered = data.email?.success || data.whatsapp?.success;
      showToast(`Quotation generated ${describeDelivery(data)}`, delivered ? 'success' : 'error');
    } catch (err) {
      showToast(`Send quotation failed: ${err.message}`, 'error');
    } finally {
      setSendingQuotation(false);
    }
  };

  const handleCompleteOrder = async () => {
    // First save any pending edits
    await handleSave();
    setCompletingOrder(true);
    try {
      const res = await fetch(`/api/orders/${selectedId}/invoice`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Complete failed');
      setOrders((prev) => prev.map((o) => (o.id === data.order.id ? data.order : o)));
      const delivered = data.email?.success || data.whatsapp?.success;
      showToast(`Order completed — invoice generated ${describeDelivery(data)}`, delivered ? 'success' : 'error');
      closeOrder();
    } catch (err) {
      showToast(`Complete failed: ${err.message}`, 'error');
    } finally {
      setCompletingOrder(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`/api/orders/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setOrders((prev) => prev.filter((o) => o.id !== id));
      if (selectedId === id) closeOrder();
      showToast('Order deleted');
    } catch {
      showToast('Failed to delete order', 'error');
    } finally {
      setDeleteConfirm(null);
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (filter === 'all') return true;
    return o.status === filter;
  });

  const counts = {
    all: orders.length,
    pending: orders.filter((o) => o.status === 'pending').length,
    confirmed: orders.filter((o) => o.status === 'confirmed').length,
    completed: orders.filter((o) => o.status === 'completed').length,
  };

  const formatDate = (d) => {
    if (!d) return '—';
    const [y, m, day] = d.split('-');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${day} ${months[Number(m) - 1]} ${y}`;
  };

  const getItemCount = (itemDetails) => {
    if (!itemDetails) return 0;
    return Object.values(itemDetails).flat().reduce((s, i) => s + (Number(i.quantity) || 0), 0);
  };

  const isCompleted = selectedOrder?.status === 'completed';

  return (
    <div className="admin-page">
      {/* Toast */}
      {toast && (
        <div className={`admin-toast admin-toast--${toast.type}`}>
          {toast.type === 'success' ? '✓' : '✕'} {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="admin-header">
        <div className="admin-header-inner">
          <div>
            <h1 className="admin-title">Order Management</h1>
            <p className="admin-subtitle">LeoShift Executive Dashboard</p>
          </div>
          <button className="admin-refresh-btn" onClick={fetchOrders} disabled={loading}>
            {loading ? '⟳ Loading…' : '⟳ Refresh'}
          </button>
        </div>
      </div>

      <div className="admin-body">
        {/* Filter Tabs */}
        <div className="admin-filter-tabs">
          {['all', 'pending', 'confirmed', 'completed'].map((f) => (
            <button
              key={f}
              className={`admin-filter-tab ${filter === f ? 'active' : ''} admin-filter-tab--${f}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
              <span className="admin-filter-count">{counts[f]}</span>
            </button>
          ))}
        </div>

        {/* Order List */}
        {loading ? (
          <div className="admin-empty">Loading orders…</div>
        ) : filteredOrders.length === 0 ? (
          <div className="admin-empty">
            <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
            <p>No {filter !== 'all' ? filter : ''} orders found.</p>
          </div>
        ) : (
          <div className="admin-order-list">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className={`admin-order-card ${selectedId === order.id ? 'admin-order-card--active' : ''}`}
                onClick={() => selectedId === order.id ? closeOrder() : openOrder(order)}
              >
                <div className="admin-order-card-top">
                  <div className="admin-order-card-left">
                    <span
                      className="admin-status-badge"
                      style={{ background: STATUS_LABELS[order.status]?.color + '22', color: STATUS_LABELS[order.status]?.color, borderColor: STATUS_LABELS[order.status]?.color + '44' }}
                    >
                      {STATUS_LABELS[order.status]?.label || order.status}
                    </span>
                    <div>
                      <div className="admin-order-name">{order.fullName}</div>
                      <div className="admin-order-meta">
                        <span>📞 {order.phone}</span>
                        <span>📅 {formatDate(order.adminDate || order.movingDate)}</span>
                        <span>📦 {TYPE_LABELS[order.type] || order.type}</span>
                        <span>🏠 {SIZE_LABELS[order.size] || order.size}</span>
                      </div>
                    </div>
                  </div>
                  <div className="admin-order-card-right">
                    {order.finalPrice != null && order.finalPrice !== '' ? (
                      <div className="admin-order-price">₹{Number(order.finalPrice).toLocaleString()}</div>
                    ) : (
                      <div className="admin-order-price-range">
                        ₹{order.estimateLow?.toLocaleString()} – ₹{order.estimateHigh?.toLocaleString()}
                      </div>
                    )}
                    <div className="admin-order-city">{order.city}</div>
                    <div className="admin-order-items-count">{getItemCount(order.itemDetails)} items</div>
                  </div>
                </div>

                {/* Expanded Detail Panel */}
                {selectedId === order.id && (
                  <div className="admin-detail-panel" onClick={(e) => e.stopPropagation()}>
                    <hr className="admin-detail-divider" />

                    <div className="admin-detail-grid">
                      {/* Customer Info */}
                      <div className="admin-detail-section">
                        <h4 className="admin-detail-section-title">Customer Details</h4>
                        <div className="admin-info-row"><span>Name</span><strong>{order.fullName}</strong></div>
                        <div className="admin-info-row"><span>Phone</span><strong>{order.phone}</strong></div>
                        <div className="admin-info-row"><span>WhatsApp</span><strong>{order.whatsapp}</strong></div>
                        <div className="admin-info-row"><span>Email</span><strong>{order.email || '—'}</strong></div>
                        <div className="admin-info-row"><span>Move Type</span><strong>{TYPE_LABELS[order.type] || order.type}</strong></div>
                        <div className="admin-info-row"><span>Size</span><strong>{SIZE_LABELS[order.size] || order.size}</strong></div>
                        <div className="admin-info-row"><span>State</span><strong style={{ textTransform: 'capitalize' }}>{order.city}</strong></div>
                        <div className="admin-info-row"><span>Submitted</span><strong>{new Date(order.createdAt).toLocaleString()}</strong></div>
                        <div className="admin-info-row"><span>Original Pickup</span><strong>{order.pickup}</strong></div>
                        <div className="admin-info-row"><span>Original Drop</span><strong>{order.drop}</strong></div>
                        {order.quotationNo && (
                          <div className="admin-info-row">
                            <span>Quotation</span>
                            <strong>
                              #{order.quotationNo} ({formatDate(order.quotationDate)}){' '}
                              {order.quotationPdfUrl && (
                                <a href={order.quotationPdfUrl} target="_blank" rel="noopener noreferrer">View PDF</a>
                              )}
                            </strong>
                          </div>
                        )}
                        {order.invoiceNo && (
                          <div className="admin-info-row">
                            <span>Invoice</span>
                            <strong>
                              #{order.invoiceNo} ({formatDate(order.invoiceDate)}){' '}
                              {order.invoicePdfUrl && (
                                <a href={order.invoicePdfUrl} target="_blank" rel="noopener noreferrer">View PDF</a>
                              )}
                            </strong>
                          </div>
                        )}
                      </div>

                      {/* Items — editable or read-only */}
                      <div className="admin-detail-section">
                        <h4 className="admin-detail-section-title">Items</h4>
                        {isCompleted ? (
                          // Read-only for completed orders
                          <>
                            {order.itemDetails && Object.entries(order.itemDetails).map(([section, items]) => (
                              items.length > 0 && (
                                <div key={section} style={{ marginBottom: 10 }}>
                                  <div className="admin-item-section-title">
                                    {section === 'living' ? 'Living Room' : section === 'others' ? 'Others' : section.charAt(0).toUpperCase() + section.slice(1)}
                                  </div>
                                  {items.map((item, i) => (
                                    <div key={i} className="admin-item-row">
                                      <span>{item.name || '(Unnamed)'}</span>
                                      <span>{item.quantity} × ₹{Number(item.unitPrice).toLocaleString()}</span>
                                    </div>
                                  ))}
                                </div>
                              )
                            ))}
                          </>
                        ) : (
                          // Editable items
                          <>
                            {Object.entries(editItems).map(([section, items]) => (
                              <div key={section} style={{ marginBottom: 14 }}>
                                <div className="admin-item-section-title">
                                  {section === 'living' ? 'Living Room' : section === 'others' ? 'Others' : section.charAt(0).toUpperCase() + section.slice(1)}
                                </div>
                                {items.map((item) => (
                                  <div key={item.id} className="admin-item-edit-row">
                                    <input
                                      className="admin-input admin-item-input admin-item-input--name"
                                      placeholder="Item name"
                                      value={item.name}
                                      onChange={(e) => updateEditItem(section, item.id, 'name', e.target.value)}
                                    />
                                    <input
                                      className="admin-input admin-item-input admin-item-input--qty"
                                      type="number"
                                      min="1"
                                      placeholder="Qty"
                                      value={item.quantity}
                                      onChange={(e) => updateEditItem(section, item.id, 'quantity', e.target.value)}
                                    />
                                    <input
                                      className="admin-input admin-item-input admin-item-input--price"
                                      type="number"
                                      min="0"
                                      placeholder="₹ Price"
                                      value={item.unitPrice}
                                      onChange={(e) => updateEditItem(section, item.id, 'unitPrice', e.target.value)}
                                    />
                                    <button
                                      className="admin-item-remove-btn"
                                      onClick={() => removeEditItem(section, item.id)}
                                      title="Remove item"
                                    >✕</button>
                                  </div>
                                ))}
                                <button
                                  className="admin-item-add-btn"
                                  onClick={() => addEditItem(section)}
                                >+ Add item</button>
                              </div>
                            ))}
                          </>
                        )}
                        <div className="admin-estimate-block">
                          <div>Customer Estimate</div>
                          <strong>₹{order.estimateLow?.toLocaleString()} – ₹{order.estimateHigh?.toLocaleString()}</strong>
                        </div>
                        {!isCompleted && (
                          <div className="admin-estimate-block" style={{ marginTop: 4 }}>
                            <div>Revised Total</div>
                            <strong style={{ color: '#38bdf8' }}>₹{calcEditTotal().toLocaleString()}</strong>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Admin Edit Form */}
                    {!isCompleted && (
                      <div className="admin-edit-section">
                        <h4 className="admin-detail-section-title">Admin Edit</h4>
                        <div className="admin-edit-grid">
                          <div className="admin-form-group">
                            <label>Confirmed Moving Date</label>
                            <input
                              type="date"
                              className="admin-input"
                              value={editData.adminDate || ''}
                              min={new Date().toISOString().slice(0, 10)}
                              onChange={(e) => setEditData((p) => ({ ...p, adminDate: e.target.value }))}
                            />
                          </div>
                          <div className="admin-form-group">
                            <label>Final Price (₹)</label>
                            <input
                              type="number"
                              className="admin-input"
                              placeholder="e.g. 8500"
                              value={editData.finalPrice ?? ''}
                              onChange={(e) => setEditData((p) => ({ ...p, finalPrice: e.target.value }))}
                            />
                          </div>
                          <div className="admin-form-group admin-form-group--full">
                            <label>Full Pickup Address (with floor, landmark, etc.)</label>
                            <textarea
                              className="admin-input admin-textarea"
                              rows={3}
                              placeholder="e.g. Flat 3B, 2nd Floor, Green Valley Apts, Near City Mall, Bhubaneswar, 751001"
                              value={editData.adminPickup || ''}
                              onChange={(e) => setEditData((p) => ({ ...p, adminPickup: e.target.value }))}
                            />
                          </div>
                          <div className="admin-form-group admin-form-group--full">
                            <label>Full Drop Address (with floor, landmark, etc.)</label>
                            <textarea
                              className="admin-input admin-textarea"
                              rows={3}
                              placeholder="e.g. Near AIIMS satellite centre, Bampada, Balasore, Odisha, 756003"
                              value={editData.adminDrop || ''}
                              onChange={(e) => setEditData((p) => ({ ...p, adminDrop: e.target.value }))}
                            />
                          </div>
                          <div className="admin-form-group admin-form-group--full">
                            <label>Internal Notes</label>
                            <textarea
                              className="admin-input admin-textarea"
                              rows={2}
                              placeholder="Any internal notes for the team…"
                              value={editData.adminNotes || ''}
                              onChange={(e) => setEditData((p) => ({ ...p, adminNotes: e.target.value }))}
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Quotation & Billing Details — feeds the quotation/invoice PDFs */}
                    {!isCompleted && (
                      <div className="admin-edit-section">
                        <h4 className="admin-detail-section-title">Quotation &amp; Billing Details</h4>
                        <div className="admin-edit-grid">
                          <div className="admin-form-group">
                            <label>Packing Date</label>
                            <input
                              type="date"
                              className="admin-input"
                              value={editBilling.packingDate || ''}
                              onChange={(e) => updateBilling('packingDate', e.target.value)}
                            />
                          </div>

                          <div className="admin-form-group">
                            <label>Easy Access for Loading/Unloading</label>
                            <select className="admin-input" value={editBilling.easyAccess || 'Yes'} onChange={(e) => updateBilling('easyAccess', e.target.value)}>
                              <option value="Yes">Yes</option>
                              <option value="No">No</option>
                            </select>
                          </div>
                          <div className="admin-form-group">
                            <label>Items Down via Balcony</label>
                            <select className="admin-input" value={editBilling.balconyAccess || 'N/A'} onChange={(e) => updateBilling('balconyAccess', e.target.value)}>
                              <option value="N/A">N/A</option>
                              <option value="Yes">Yes</option>
                              <option value="No">No</option>
                            </select>
                          </div>
                          <div className="admin-form-group admin-form-group--full">
                            <label>Loading/Unloading Restrictions</label>
                            <input className="admin-input" value={editBilling.restrictions || ''} onChange={(e) => updateBilling('restrictions', e.target.value)} />
                          </div>
                          <div className="admin-form-group admin-form-group--full">
                            <label>Special Needs / Concerns</label>
                            <input className="admin-input" value={editBilling.specialNeeds || ''} onChange={(e) => updateBilling('specialNeeds', e.target.value)} />
                          </div>
                          <div className="admin-form-group admin-form-group--full">
                            <label>Remark (shown on document)</label>
                            <input className="admin-input" value={editBilling.remark || ''} onChange={(e) => updateBilling('remark', e.target.value)} />
                          </div>

                          <div className="admin-form-group">
                            <label>Freight (₹)</label>
                            <input type="number" className="admin-input" value={editBilling.charges?.freight ?? ''} onChange={(e) => updateCharge('freight', e.target.value)} />
                          </div>
                          <div className="admin-form-group">
                            <label>Packing Charge (₹)</label>
                            <input type="number" className="admin-input" value={editBilling.charges?.packingCharge ?? ''} onChange={(e) => updateCharge('packingCharge', e.target.value)} />
                          </div>
                          <div className="admin-form-group">
                            <label>Unpacking Charge (₹)</label>
                            <input type="number" className="admin-input" value={editBilling.charges?.unpackingCharge ?? ''} onChange={(e) => updateCharge('unpackingCharge', e.target.value)} />
                          </div>
                          <div className="admin-form-group">
                            <label>Loading Charge (₹)</label>
                            <input type="number" className="admin-input" value={editBilling.charges?.loadingCharge ?? ''} onChange={(e) => updateCharge('loadingCharge', e.target.value)} />
                          </div>
                          <div className="admin-form-group">
                            <label>Unloading Charge (₹)</label>
                            <input type="number" className="admin-input" value={editBilling.charges?.unloadingCharge ?? ''} onChange={(e) => updateCharge('unloadingCharge', e.target.value)} />
                          </div>
                          <div className="admin-form-group">
                            <label>Pack Material Charge (₹)</label>
                            <input type="number" className="admin-input" value={editBilling.charges?.packMaterialCharge ?? ''} onChange={(e) => updateCharge('packMaterialCharge', e.target.value)} />
                          </div>
                          <div className="admin-form-group">
                            <label>Other Charge (₹)</label>
                            <input type="number" className="admin-input" value={editBilling.charges?.otherCharge ?? ''} onChange={(e) => updateCharge('otherCharge', e.target.value)} />
                          </div>
                          <div className="admin-form-group">
                            <label>Discount (₹)</label>
                            <input type="number" className="admin-input" value={editBilling.charges?.discount ?? ''} onChange={(e) => updateCharge('discount', e.target.value)} />
                          </div>
                          <div className="admin-form-group">
                            <label>SGST (%)</label>
                            <input type="number" className="admin-input" value={editBilling.charges?.sgstPercent ?? ''} onChange={(e) => updateCharge('sgstPercent', e.target.value)} />
                          </div>
                          <div className="admin-form-group">
                            <label>CGST (%)</label>
                            <input type="number" className="admin-input" value={editBilling.charges?.cgstPercent ?? ''} onChange={(e) => updateCharge('cgstPercent', e.target.value)} />
                          </div>
                          <div className="admin-form-group">
                            <label>Insurance Charge (₹, blank = Optional)</label>
                            <input
                              type="number"
                              className="admin-input"
                              placeholder="Leave blank for “Optional”"
                              value={editBilling.charges?.insuranceCharge ?? ''}
                              onChange={(e) => updateCharge('insuranceCharge', e.target.value === '' ? null : e.target.value)}
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Completed — read-only view */}
                    {isCompleted && (
                      <div className="admin-edit-section">
                        <h4 className="admin-detail-section-title">Confirmed Details <span className="admin-completed-tag">Completed • Non-editable</span></h4>
                        <div className="admin-edit-grid">
                          <div className="admin-form-group">
                            <label>Moving Date</label>
                            <div className="admin-readonly">{formatDate(order.adminDate)}</div>
                          </div>
                          <div className="admin-form-group">
                            <label>Final Price</label>
                            <div className="admin-readonly">{order.finalPrice != null ? `₹${Number(order.finalPrice).toLocaleString()}` : '—'}</div>
                          </div>
                          <div className="admin-form-group admin-form-group--full">
                            <label>Full Pickup Address</label>
                            <div className="admin-readonly">{order.adminPickup || '—'}</div>
                          </div>
                          <div className="admin-form-group admin-form-group--full">
                            <label>Full Drop Address</label>
                            <div className="admin-readonly">{order.adminDrop || '—'}</div>
                          </div>
                          {order.adminNotes && (
                            <div className="admin-form-group admin-form-group--full">
                              <label>Notes</label>
                              <div className="admin-readonly">{order.adminNotes}</div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="admin-action-row">
                      <div className="admin-action-left">
                        {!isCompleted && (
                          <>
                            <button
                              className="admin-btn admin-btn--save"
                              onClick={() => handleSave()}
                              disabled={saving}
                            >
                              {saving ? 'Saving…' : '💾 Save Changes'}
                            </button>
                            <button
                              className="admin-btn admin-btn--confirm"
                              onClick={() => handleSendQuotation()}
                              disabled={saving || sendingQuotation || completingOrder}
                            >
                              {sendingQuotation
                                ? '⏳ Sending…'
                                : order.status === 'pending'
                                  ? '📤 Send Quotation'
                                  : '📤 Resend Quotation'}
                            </button>
                            {order.status === 'confirmed' && (
                              <button
                                className="admin-btn admin-btn--complete"
                                onClick={() => handleCompleteOrder()}
                                disabled={saving || sendingQuotation || completingOrder}
                              >
                                {completingOrder ? '⏳ Completing…' : '🧾 Mark Completed & Send Invoice'}
                              </button>
                            )}
                          </>
                        )}
                      </div>
                      <div className="admin-action-right">
                        {deleteConfirm === order.id ? (
                          <>
                            <span className="admin-delete-confirm-text">Are you sure?</span>
                            <button className="admin-btn admin-btn--danger" onClick={() => handleDelete(order.id)}>Yes, Delete</button>
                            <button className="admin-btn admin-btn--ghost" onClick={() => setDeleteConfirm(null)}>Cancel</button>
                          </>
                        ) : (
                          <button
                            className="admin-btn admin-btn--danger-outline"
                            onClick={() => setDeleteConfirm(order.id)}
                          >
                            🗑 Delete
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
