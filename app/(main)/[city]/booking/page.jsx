'use client';

import { useState, use, useRef } from 'react';
import { notFound } from 'next/navigation';
import { getCityContent } from '../../../../data/cityContent';
import CustomSelect from '../../../components/ui/CustomSelect';

const MOVE_TYPE_OPTIONS = [
  { value: 'home', label: 'Home Shifting' },
  { value: 'office', label: 'Office Relocation' },
  { value: 'vehicle', label: 'Vehicle Transport' },
  { value: 'intercity', label: 'Intercity Shifting' },
];

const SIZE_OPTIONS = [
  { value: '1bhk', label: '1 BHK' },
  { value: '2bhk', label: '2 BHK' },
  { value: '3bhk+', label: '3 BHK+' },
  { value: 'villa', label: 'Villa / Duplex' },
];

export default function BookingPage({ params }) {
  const resolvedParams = use(params);
  const cityKey = resolvedParams.city.toLowerCase();
  const city = getCityContent(cityKey);
  const formRef = useRef(null);
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [pendingPopup, setPendingPopup] = useState(false);

  const [basicDetails, setBasicDetails] = useState({
    fullName: '',
    phone: '',
    whatsapp: '',
    email: '',
    type: '',
    pickup: '',
    drop: '',
    movingDate: '',
    size: '',
  });
  const [whatsappSame, setWhatsappSame] = useState(false);
  const [errors, setErrors] = useState({ fullName: '', phone: '', whatsapp: '', email: '', type: '', pickup: '', drop: '', movingDate: '', size: '' });

  const cleanNumber = (value) => value.replace(/[^\d]/g, '');
  const todayDate = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });
  const isValidIndianNumber = (value) => {
    const digits = cleanNumber(value);
    if (!digits) return false;
    if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits)) return true;
    if (digits.length === 12 && digits.startsWith('91') && /^[6-9]\d{9}$/.test(digits.slice(2))) return true;
    return false;
  };
  const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

  const handleFullNameChange = (value) => {
    const sanitized = value.replace(/\d/g, '');
    setBasicDetails((prev) => ({ ...prev, fullName: sanitized }));
    if (!sanitized.trim()) {
      setErrors((prev) => ({ ...prev, fullName: 'Name is required' }));
    } else {
      setErrors((prev) => ({ ...prev, fullName: '' }));
    }
  };

  const handlePhoneChange = (value) => {
    const filtered = value.replace(/[^\d+]/g, '');
    setBasicDetails((prev) => {
      const next = { ...prev, phone: filtered };
      if (whatsappSame) next.whatsapp = filtered;
      return next;
    });

    if (!filtered) {
      setErrors((prev) => ({ ...prev, phone: 'Mobile number is required' }));
    } else if (!isValidIndianNumber(filtered)) {
      setErrors((prev) => ({ ...prev, phone: 'Enter a valid Indian mobile number' }));
    } else {
      setErrors((prev) => ({ ...prev, phone: '' }));
    }
  };

  const handleWhatsappChange = (value) => {
    const filtered = value.replace(/[^\d+]/g, '');
    setBasicDetails((prev) => ({ ...prev, whatsapp: filtered }));

    if (!filtered) {
      setErrors((prev) => ({ ...prev, whatsapp: 'WhatsApp number is required' }));
    } else if (!isValidIndianNumber(filtered)) {
      setErrors((prev) => ({ ...prev, whatsapp: 'Enter a valid Indian mobile number' }));
    } else {
      setErrors((prev) => ({ ...prev, whatsapp: '' }));
    }
  };

  const handleEmailChange = (value) => {
    setBasicDetails((prev) => ({ ...prev, email: value }));
    if (!value.trim()) {
      setErrors((prev) => ({ ...prev, email: 'Email address is required' }));
    } else if (!isValidEmail(value)) {
      setErrors((prev) => ({ ...prev, email: 'Enter a valid email address' }));
    } else {
      setErrors((prev) => ({ ...prev, email: '' }));
    }
  };

  const defaultItems = {
    bedroom: [
      { id: 1, name: 'Bedframe', feature: 'Dismantlable', quantity: 1, unitPrice: 1200 },
      { id: 2, name: 'Mattress', feature: 'Foldable', quantity: 2, unitPrice: 800 },
    ],
    kitchen: [
      { id: 1, name: 'Cabinet', feature: 'Standard', quantity: 1, unitPrice: 900 },
      { id: 2, name: 'Appliances', feature: 'Mixed', quantity: 1, unitPrice: 600 },
    ],
    living: [
      { id: 1, name: 'Sofa', feature: 'Standard', quantity: 1, unitPrice: 1500 },
      { id: 2, name: 'TV Unit', feature: 'Standard', quantity: 1, unitPrice: 700 },
    ],
    others: [
      { id: 1, name: 'Misc items', feature: 'Various', quantity: 1, unitPrice: 400 },
    ],
  };
  const [itemDetails, setItemDetails] = useState(defaultItems);
  const [sectionEnabled, setSectionEnabled] = useState({ bedroom: true, kitchen: true, living: true, others: true });

  const toggleSection = (section) => setSectionEnabled((prev) => ({ ...prev, [section]: !prev[section] }));

  const stepCount = 3;

  const updateBasic = (field, value) => {
    if (field === 'fullName') return handleFullNameChange(value);
    if (field === 'phone') return handlePhoneChange(value);
    if (field === 'whatsapp') return handleWhatsappChange(value);
    if (field === 'email') return handleEmailChange(value);

    setBasicDetails((prev) => ({ ...prev, [field]: value }));

    if (field === 'type') {
      setErrors((prev) => ({ ...prev, type: value ? '' : 'Select a move type' }));
    }
    if (field === 'size') {
      setErrors((prev) => ({ ...prev, size: value ? '' : 'Select a size' }));
    }
    if (field === 'pickup') {
      setErrors((prev) => ({ ...prev, pickup: value.trim() ? '' : 'Pickup location is required' }));
    }
    if (field === 'drop') {
      setErrors((prev) => ({ ...prev, drop: value.trim() ? '' : 'Drop location is required' }));
    }
    if (field === 'movingDate') {
      if (!value) {
        setErrors((prev) => ({ ...prev, movingDate: 'Moving date is required' }));
      } else if (value < todayDate) {
        setErrors((prev) => ({ ...prev, movingDate: 'Moving date cannot be in the past' }));
      } else {
        setErrors((prev) => ({ ...prev, movingDate: '' }));
      }
    }
  };

  const updateItem = (section, id, key, value) => {
    setItemDetails((prev) => ({
      ...prev,
      [section]: prev[section].map((item) => item.id === id ? { ...item, [key]: value } : item),
    }));
  };

  const addItem = (section) => {
    setItemDetails((prev) => {
      const nextId = prev[section].length ? Math.max(...prev[section].map((i) => i.id)) + 1 : 1;
      return {
        ...prev,
        [section]: [...prev[section], { id: nextId, name: '', feature: '', quantity: 1, unitPrice: 0 }],
      };
    });
  };

  const removeItem = (section, id) => {
    setItemDetails((prev) => ({
      ...prev,
      [section]: prev[section].filter((item) => item.id !== id),
    }));
  };

  const getTotal = () =>
    Object.entries(itemDetails).reduce((sum, [section, items]) => {
      if (!sectionEnabled[section]) return sum;
      return sum + items.reduce((s, item) => s + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0), 0);
    }, 0);

  const estimateLow = Math.round(getTotal() * 0.9);
  const estimateHigh = Math.round(getTotal() * 1.2);

  const validateBasic = () => {
    let isValid = true;

    if (!basicDetails.fullName.trim()) {
      setErrors((prev) => ({ ...prev, fullName: 'Name is required' }));
      isValid = false;
    } else if (/\d/.test(basicDetails.fullName)) {
      setErrors((prev) => ({ ...prev, fullName: 'Name cannot contain numbers' }));
      isValid = false;
    }

    if (!isValidIndianNumber(basicDetails.phone)) {
      setErrors((prev) => ({ ...prev, phone: 'Enter a valid Indian mobile number' }));
      isValid = false;
    }

    if (!isValidIndianNumber(basicDetails.whatsapp)) {
      setErrors((prev) => ({ ...prev, whatsapp: 'Enter a valid Indian WhatsApp number' }));
      isValid = false;
    }

    if (!isValidEmail(basicDetails.email)) {
      setErrors((prev) => ({ ...prev, email: 'Enter a valid email address' }));
      isValid = false;
    }

    if (!basicDetails.type) {
      setErrors((prev) => ({ ...prev, type: 'Select a move type' }));
      isValid = false;
    }

    if (!basicDetails.pickup.trim()) {
      setErrors((prev) => ({ ...prev, pickup: 'Pickup location is required' }));
      isValid = false;
    }

    if (!basicDetails.drop.trim()) {
      setErrors((prev) => ({ ...prev, drop: 'Drop location is required' }));
      isValid = false;
    }

    if (!basicDetails.movingDate) {
      setErrors((prev) => ({ ...prev, movingDate: 'Moving date is required' }));
      isValid = false;
    } else if (basicDetails.movingDate < todayDate) {
      setErrors((prev) => ({ ...prev, movingDate: 'Moving date cannot be in the past' }));
      isValid = false;
    }

    if (!basicDetails.size) {
      setErrors((prev) => ({ ...prev, size: 'Select a size' }));
      isValid = false;
    }

    return isValid;
  };

  const scrollToForm = () => {
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 0);
  };

  const goNext = () => {
    if (step === 1) {
      if (!validateBasic()) return;
    }
    if (step < stepCount) {
      setStep(step + 1);
      scrollToForm();
    }
  };
  const goBack = () => {
    if (step > 1) {
      setStep(step - 1);
      scrollToForm();
    }
  };

  const handleFinalSubmit = async (e) => {
    e.preventDefault();
    console.log('[Booking] handleFinalSubmit triggered');
    try {
      console.log('[Booking] Calling POST /api/orders...');
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          city: cityKey,
          fullName: basicDetails.fullName,
          phone: basicDetails.phone,
          whatsapp: basicDetails.whatsapp,
          email: basicDetails.email,
          type: basicDetails.type,
          pickup: basicDetails.pickup,
          drop: basicDetails.drop,
          movingDate: basicDetails.movingDate,
          size: basicDetails.size,
          itemDetails: Object.fromEntries(Object.entries(itemDetails).filter(([s]) => sectionEnabled[s])),
        }),
      });
      console.log('[Booking] Response status:', res.status);
      if (res.status === 409) {
        setPendingPopup(true);
        scrollToForm();
        return;
      }
      const data = await res.json();
      console.log('[Booking] Response body:', data);
    } catch (err) {
      console.error('[Booking] fetch /api/orders failed:', err);
    }
    setSubmitted(true);
    scrollToForm();
  };

  return (
    <>
      {/* City Hero */}
      <section className="booking-hero">
        <div className="container">
          <span className="section-tag" style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white' }}>
            📍 {city.name.toUpperCase()}
          </span>
          <h1 className="section-title">
            Book Your Move in <br /><span style={{ color: 'var(--primary)' }}>{city.name}</span>
          </h1>
          <p className="section-subtitle" style={{ margin: '0 auto' }}>
            Safe, affordable, and professional packers & movers across all of {city.desc}.
          </p>
        </div>
      </section>

      {/* Pending Order Popup */}
      {pendingPopup && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9999,
          background: 'rgba(0,0,0,0.65)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '16px',
        }}>
          <div style={{
            background: 'var(--bg-card, #1e1e2e)',
            border: '1px solid rgba(255,107,53,0.3)',
            borderRadius: '16px',
            padding: '32px 28px',
            maxWidth: '460px',
            width: '100%',
            textAlign: 'center',
            boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
          }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>⏳</div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: 10 }}>Request Already Pending</h3>
            <p style={{ color: 'var(--text-secondary, #a39e9e)', lineHeight: 1.7, marginBottom: 20 }}>
              Your previous booking request is still <strong style={{ color: 'var(--primary, #ff6b35)' }}>pending</strong>.
              Once our executive confirms it, you&apos;ll be able to place a new request.<br /><br />
              If you think there&apos;s an issue, please reach out to us.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <a href="/contact" className="btn-primary" style={{ textDecoration: 'none' }}>Contact Us</a>
              <button className="btn-secondary" onClick={() => setPendingPopup(false)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Form Section */}
      <section className="booking-form-section">
        <div className="container">
          <div className="booking-steps">
            <div className={`step ${step >= 1 ? 'active' : ''}`}>
              <div className="step-num">1</div>
              <div className="step-text">Enter Details</div>
            </div>
            <div className={`step-line ${step >= 2 ? 'active' : ''}`} />
            <div className={`step ${step >= 2 ? 'active' : ''}`}>
              <div className="step-num">2</div>
              <div className="step-text">Get Quote</div>
            </div>
            <div className={`step-line ${step >= 3 ? 'active' : ''}`} />
            <div className={`step ${step >= 3 ? 'active' : ''}`}>
              <div className="step-num">3</div>
              <div className="step-text">Confirm & Submit</div>
            </div>
          </div>

          <div className="booking-form-card" ref={formRef}>
            {submitted ? (
              <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                <div style={{ fontSize: 64, marginBottom: 16 }}>🎉</div>
                <h3 className="service-title" style={{ fontSize: '1.5rem', marginBottom: 12 }}>Booking Request Sent</h3>
                <p className="service-desc">
                  Thanks for choosing LeoShift in {city.name}. Our relocation manager will call you within 15 minutes to confirm the exact quote.
                </p>
                <button className="btn-primary" style={{ marginTop: 24 }} onClick={() => {
                  setSubmitted(false);
                  setStep(1);
                  setBasicDetails({ fullName: '', phone: '', whatsapp: '', email: '', type: '', pickup: '', drop: '', movingDate: '', size: '' });
                  setWhatsappSame(false);
                  setErrors({ fullName: '', phone: '', whatsapp: '', email: '', type: '', pickup: '', drop: '', movingDate: '', size: '' });
                  setSectionEnabled({ bedroom: true, kitchen: true, living: true, others: true });
                  setItemDetails({
                    bedroom: [
                      { id: 1, name: 'Bedframe', feature: 'Dismantlable', quantity: 1, unitPrice: 1200 },
                      { id: 2, name: 'Mattress', feature: 'Foldable', quantity: 2, unitPrice: 800 },
                    ],
                    kitchen: [
                      { id: 1, name: 'Cabinet', feature: 'Standard', quantity: 1, unitPrice: 900 },
                      { id: 2, name: 'Appliances', feature: 'Mixed', quantity: 1, unitPrice: 600 },
                    ],
                    living: [
                      { id: 1, name: 'Sofa', feature: 'Standard', quantity: 1, unitPrice: 1500 },
                      { id: 2, name: 'TV Unit', feature: 'Standard', quantity: 1, unitPrice: 700 },
                    ],
                    others: [
                      { id: 1, name: 'Misc items', feature: 'Various', quantity: 1, unitPrice: 400 },
                    ],
                  });
                  scrollToForm();
                }}>
                  Book Another Move
                </button>
              </div>
            ) : (
              <form onSubmit={handleFinalSubmit}>
                <div style={{ marginBottom: 20 }}>
                  <h3 className="service-title" style={{ fontSize: '1.4rem' }}>Request Quote</h3>
                  <p className="service-desc" style={{ marginBottom: 0 }}>Complete your move details and estimate.</p>
                </div>

                <div className="mobile-step-indicator">Step {step} / {stepCount}</div>

                {step === 1 && (
                  <>
                    <div className="form-group">
                      <label>Full Name</label>
                      <input type="text" className="form-control" placeholder="Ramesh Kumar" value={basicDetails.fullName} onChange={(e) => updateBasic('fullName', e.target.value)} required />
                      {errors.fullName && <p className="input-error">{errors.fullName}</p>}
                    </div>

                    <div className="form-row form-row--aligned">
                      <div className="form-group">
                        <label>Phone Number</label>
                        <input type="tel" className="form-control" placeholder="+91 99388 87130" value={basicDetails.phone} onChange={(e) => handlePhoneChange(e.target.value)} required />
                        {errors.phone && <p className="input-error">{errors.phone}</p>}
                      </div>
                      <div className="form-group form-group--checkbox">
                        <label htmlFor="sameWhatsapp" className="checkbox-label">
                          <input
                            id="sameWhatsapp"
                            type="checkbox"
                            checked={whatsappSame}
                            style={{ marginRight: "5px" }}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setWhatsappSame(checked);
                              setErrors((prev) => ({ ...prev, whatsapp: '' }));
                              setBasicDetails((prev) => ({
                                ...prev,
                                whatsapp: checked ? prev.phone : prev.whatsapp,
                              }));
                            }}
                          />
                          WhatsApp same as mobile
                        </label>
                      </div>
                    </div>

                    <div className="form-group">
                      <label>WhatsApp Number</label>
                      <input
                        type="tel"
                        className="form-control"
                        placeholder="099388 87130"
                        value={basicDetails.whatsapp}
                        onChange={(e) => handleWhatsappChange(e.target.value)}
                        required
                        disabled={whatsappSame}
                      />
                      {errors.whatsapp && <p className="input-error">{errors.whatsapp}</p>}
                    </div>

                    <div className="form-group">
                      <label className="field-label-row">
                        Email Address
                        <span className="field-tooltip" tabIndex={0}>
                          <span className="field-tooltip-icon">?</span>
                          <span className="field-tooltip-text">
                            Make sure to add your email address correctly, as you will receive all documents (quotation &amp; invoice) via email.
                          </span>
                        </span>
                      </label>
                      <input
                        type="email"
                        className="form-control"
                        placeholder="you@example.com"
                        value={basicDetails.email}
                        onChange={(e) => handleEmailChange(e.target.value)}
                        required
                      />
                      {errors.email && <p className="input-error">{errors.email}</p>}
                    </div>

                    <div className="form-group">
                      <label>Type of Move</label>
                      <CustomSelect
                        value={basicDetails.type}
                        onChange={(value) => updateBasic('type', value)}
                        options={MOVE_TYPE_OPTIONS}
                        placeholder="Select service type"
                      />
                      {errors.type && <p className="input-error">{errors.type}</p>}
                    </div>

                    <div className="form-group">
                      <label>Pickup Address</label>
                      <input type="text" className="form-control" placeholder={`Current address in ${city.name}`} value={basicDetails.pickup} onChange={(e) => updateBasic('pickup', e.target.value)} required />
                      {errors.pickup && <p className="input-error">{errors.pickup}</p>}
                    </div>

                    <div className="form-group">
                      <label>Drop Address</label>
                      <input type="text" className="form-control" placeholder="Destination address" value={basicDetails.drop} onChange={(e) => updateBasic('drop', e.target.value)} required />
                      {errors.drop && <p className="input-error">{errors.drop}</p>}
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label>Moving Date</label>
                        <input
                          type="date"
                          className="form-control"
                          min={todayDate}
                          value={basicDetails.movingDate}
                          onChange={(e) => updateBasic('movingDate', e.target.value)}
                          required
                        />
                        {errors.movingDate && <p className="input-error">{errors.movingDate}</p>}
                      </div>
                      <div className="form-group">
                        <label>Current Size / BHK</label>
                        <CustomSelect
                          value={basicDetails.size}
                          onChange={(value) => updateBasic('size', value)}
                          options={SIZE_OPTIONS}
                          placeholder="Select size"
                        />
                        {errors.size && <p className="input-error">{errors.size}</p>}
                      </div>
                    </div>

                    <div className="button-row button-row-right">
                      <button type="button" className="btn-primary" onClick={goNext}>Next</button>
                    </div>
                  </>
                )}

                {step === 2 && (
                  <>
                    {['bedroom', 'kitchen', 'living', 'others'].map((sectionKey) => {
                      const enabled = sectionEnabled[sectionKey];
                      return (
                        <div key={sectionKey} className={`booking-item-section${enabled ? '' : ' booking-item-section--disabled'}`}>
                          <div className="booking-item-section-header">
                            <span className="booking-item-section-dot" />
                            <span>{sectionKey === 'living' ? 'Living Room' : sectionKey === 'others' ? 'Others' : sectionKey.charAt(0).toUpperCase() + sectionKey.slice(1)}</span>
                            {!enabled && <span className="booking-section-skip-tag">Not included</span>}
                            <label className="booking-section-toggle" title={enabled ? 'Click to skip this section' : 'Click to include this section'}>
                              <input type="checkbox" checked={enabled} onChange={() => toggleSection(sectionKey)} />
                              <span className="booking-section-toggle-track" />
                            </label>
                          </div>
                          {enabled && (
                            <>
                              {itemDetails[sectionKey].map((item) => (
                                <div key={item.id} className="booking-item-row">
                                  <div className="booking-item-name-group">
                                    <label>Item Name</label>
                                    <input type="text" className="form-control" value={item.name} onChange={(e) => updateItem(sectionKey, item.id, 'name', e.target.value)} placeholder="Item name" required />
                                  </div>
                                  <div className="booking-item-qty-group">
                                    <label>Qty</label>
                                    <div className="booking-item-qty-inner">
                                      <input type="number" min="1" className="form-control booking-item-qty-input" value={item.quantity} onChange={(e) => updateItem(sectionKey, item.id, 'quantity', e.target.value)} />
                                      <button
                                        type="button"
                                        className="booking-item-remove-btn"
                                        onClick={() => removeItem(sectionKey, item.id)}
                                        style={{ visibility: itemDetails[sectionKey].length > 1 ? undefined : 'hidden' }}
                                      >✕</button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                              <div className="booking-item-add-row">
                                <button type="button" className="booking-item-add-btn" onClick={() => addItem(sectionKey)}>+ Add More</button>
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}
                    <div className="button-row">
                      <button type="button" className="btn-secondary" onClick={goBack}>Back</button>
                      <button type="button" className="btn-primary" onClick={goNext}>Next</button>
                    </div>
                  </>
                )}

                {step === 3 && (
                  <>
                    <div style={{ marginBottom: 16 }}>
                      <h4>Estimated price range</h4>
                      <p style={{ margin: 0, fontSize: '1.3rem', fontWeight: 700 }}>₹ {estimateLow.toLocaleString()} - ₹ {estimateHigh.toLocaleString()}</p>
                      <p style={{ margin: '8px 0 0', color: '#a39e9e' }}><strong>Price may be negotiable after discussing with our executing team.</strong></p>
                    </div>
                    <div style={{ marginBottom: 16 }}>
                      <h5>Basic Details</h5>
                      <p style={{ margin: 3 }}>Name: {basicDetails.fullName || '-'}</p>
                      <p style={{ margin: 3 }}>Phone: {basicDetails.phone || '-'}</p>
                      <p style={{ margin: 3 }}>Whatsapp: {basicDetails.whatsapp || '-'}</p>
                      <p style={{ margin: 3 }}>Email: {basicDetails.email || '-'}</p>
                      <p style={{ margin: 3 }}>Move Type: {MOVE_TYPE_OPTIONS.find((o) => o.value === basicDetails.type)?.label || '-'}</p>
                      <p style={{ margin: 3 }}>Pickup: {basicDetails.pickup || '-'}</p>
                      <p style={{ margin: 3 }}>Drop: {basicDetails.drop || '-'}</p>
                      <p style={{ margin: 3 }}>Date: {basicDetails.movingDate || '-'}</p>
                      <p style={{ margin: 3 }}>Size: {SIZE_OPTIONS.find((o) => o.value === basicDetails.size)?.label || '-'}</p>
                    </div>
                    <div style={{ marginBottom: 24 }}>
                      <h5>Selected Items</h5>
                      {Object.entries(itemDetails).filter(([section]) => sectionEnabled[section]).map(([section, items]) => (
                        <div key={section} style={{ marginBottom: 8 }}>
                          <strong>{section === 'living' ? 'Living Room' : section === 'others' ? 'Others' : section.charAt(0).toUpperCase() + section.slice(1)}:</strong>
                          <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
                            {items.map((item) => (
                              <li key={item.id} style={{ lineHeight: '1.4rem' }}>
                                {item.name || '(Unnamed)'} {item.feature ? `(${item.feature})` : ''} × {item.quantity}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                    <div className="form-group" style={{ marginBottom: 24 }}>
                      <label style={{ fontWeight: '600' }}>Final Note</label>
                      <p>After clicking Get Free Quote, we will respond with complete rate and negotiation support.</p>
                    </div>

                    <div className="button-row">
                      <button type="button" className="btn-secondary" onClick={goBack}>Back</button>
                      <button type="submit" className="btn-primary">Get Free Quote</button>
                    </div>
                  </>
                )}
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="why-section">
        <div className="container">
          <div className="why-header">
            <span className="section-tag" style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.7)', borderColor: 'rgba(255,255,255,0.1)' }}>{city.tag}</span>
            <h2 className="section-title">{city.why.heading}</h2>
          </div>
          <div className="why-grid">
            {city.why.cards.map((card, i) => (
              <div className="why-card" key={i}>
                <div className="service-icon">{card.icon}</div>
                <h3 className="service-title">{card.title}</h3>
                <p className="service-desc" style={{ marginBottom: 0 }}>{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SEO City Content */}
      <section className="seo-section" style={{ padding: '80px 0', background: 'var(--bg-dark)' }}>
        <div className="container" style={{ maxWidth: 800 }}>
          <h2 className="section-title" style={{ fontSize: '2rem', marginBottom: 24, textAlign: 'center' }}>
            {city.seo.heading}
          </h2>
          <div style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: '15px' }}>
            <p style={{ marginBottom: 16 }}>{city.seo.para1}</p>
            <p>{city.seo.para2}</p>
            <ul style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              marginTop: '24px',
              padding: 0,
              listStyle: 'none'
            }}>
              {city.seo.keywords.map((keyword, i) => (
                <li key={i} style={{
                  background: 'rgba(255, 107, 53, 0.1)',
                  color: 'var(--primary-light)',
                  padding: '6px 16px',
                  borderRadius: '20px',
                  fontSize: '13px',
                  border: '1px solid rgba(255, 107, 53, 0.2)'
                }}>
                  {keyword}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
