'use client';

import { useState, use } from 'react';
import { notFound } from 'next/navigation';

const cityData = {
  odisha: {
    name: 'Odisha',
    state: 'Odisha',
    tag: 'Odisha\'s Favourite',
    desc: 'Bhubaneswar, Cuttack, Puri, Rourkela & beyond',
  },
  bhubaneswar: {
    name: 'Bhubaneswar',
    state: 'Odisha',
    tag: 'Capital\'s Choice',
    desc: 'Patia, Khandagiri, Rasulgarh, Saheed Nagar & beyond',
  },
  kolkata: {
    name: 'Kolkata',
    state: 'West Bengal',
    tag: 'Kolkata\'s Finest',
    desc: 'Salt Lake, New Town, Alipore, Howrah & beyond',
  }
};

export default function BookingPage({ params }) {
  const resolvedParams = use(params);
  const cityKey = resolvedParams.city.toLowerCase();
  
  // Fallback to dynamic data if city not in predefined list
  const city = cityData[cityKey] || {
    name: cityKey.charAt(0).toUpperCase() + cityKey.slice(1),
    state: cityKey.charAt(0).toUpperCase() + cityKey.slice(1),
    tag: 'Top Choice',
    desc: 'all major neighborhoods & beyond',
  };
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);

  const [basicDetails, setBasicDetails] = useState({
    fullName: '',
    phone: '',
    whatsapp: '',
    type: '',
    pickup: '',
    drop: '',
    movingDate: '',
    size: '',
  });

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

  const stepCount = 3;

  const updateBasic = (field, value) => {
    setBasicDetails((prev) => ({ ...prev, [field]: value }));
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

  const getTotal = () => {
    const total = Object.values(itemDetails).flat().reduce((sum, item) => {
      const q = Number(item.quantity) || 0;
      const p = Number(item.unitPrice) || 0;
      return sum + q * p;
    }, 0);
    return total;
  };

  const estimateLow = Math.round(getTotal() * 0.9);
  const estimateHigh = Math.round(getTotal() * 1.2);

  const goNext = () => {
    if (step < stepCount) setStep(step + 1);
  };
  const goBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleFinalSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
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
              <div className="step-text">Confirm & Pay</div>
            </div>
          </div>

          <div className="booking-form-card">
            {submitted ? (
              <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                <div style={{ fontSize: 64, marginBottom: 16 }}>🎉</div>
                <h3 className="service-title" style={{ fontSize: '1.5rem', marginBottom: 12 }}>Booking Request Sent</h3>
                <p className="service-desc">
                  Thanks for choosing LeoShift in {city.name}. Our relocation manager will call you within 15 minutes to confirm the exact quote.
                </p>
                <button className="btn-primary" style={{ marginTop: 24 }} onClick={() => { setSubmitted(false); setStep(1); }}>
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
                    <div className="form-row">
                      <div className="form-group">
                        <label>Full Name</label>
                        <input type="text" className="form-control" placeholder="Ramesh Kumar" value={basicDetails.fullName} onChange={(e) => updateBasic('fullName', e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label>Phone Number</label>
                        <input type="tel" className="form-control" placeholder="+91 98765 43210" value={basicDetails.phone} onChange={(e) => updateBasic('phone', e.target.value)} required />
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Whatsapp Number</label>
                      <input type="tel" className="form-control" placeholder="+91 98765 43210" value={basicDetails.whatsapp} onChange={(e) => updateBasic('whatsapp', e.target.value)} required />
                    </div>

                    <div className="form-group">
                      <label>Type of Move</label>
                      <select className="form-control" value={basicDetails.type} onChange={(e) => updateBasic('type', e.target.value)} required>
                        <option value="" disabled>Select service type</option>
                        <option value="home">Home Shifting</option>
                        <option value="office">Office Relocation</option>
                        <option value="vehicle">Vehicle Transport</option>
                        <option value="intercity">Intercity Shifting</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Pickup Address</label>
                      <input type="text" className="form-control" placeholder={`Current address in ${city.name}`} value={basicDetails.pickup} onChange={(e) => updateBasic('pickup', e.target.value)} required />
                    </div>

                    <div className="form-group">
                      <label>Drop Address</label>
                      <input type="text" className="form-control" placeholder="Destination address" value={basicDetails.drop} onChange={(e) => updateBasic('drop', e.target.value)} required />
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label>Moving Date</label>
                        <input type="date" className="form-control" value={basicDetails.movingDate} onChange={(e) => updateBasic('movingDate', e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label>Size / BHK</label>
                        <select className="form-control" value={basicDetails.size} onChange={(e) => updateBasic('size', e.target.value)} required>
                          <option value="" disabled>Select size</option>
                          <option value="1bhk">1 BHK</option>
                          <option value="2bhk">2 BHK</option>
                          <option value="3bhk+">3 BHK+</option>
                          <option value="villa">Villa / Duplex</option>
                        </select>
                      </div>
                    </div>

                    <div className="button-row button-row-right">
                      <button type="button" className="btn-primary" onClick={goNext}>Next</button>
                    </div>
                  </>
                )}

                {step === 2 && (
                  <>
                    {['bedroom', 'kitchen', 'living', 'others'].map((sectionKey) => (
                      <div key={sectionKey} style={{ marginBottom: 24 }}>
                        <h4 style={{ marginBottom: 12, textTransform: 'capitalize' }}>{sectionKey === 'living' ? 'Living Room' : sectionKey === 'others' ? 'Others' : sectionKey.charAt(0).toUpperCase() + sectionKey.slice(1)}</h4>
                        {itemDetails[sectionKey].map((item) => (
                          <div key={item.id} className="form-row" style={{ alignItems: 'center' }}>
                            <div className="form-group" style={{ flex: 3 }}>
                              <label>Item Name</label>
                              <input type="text" className="form-control" value={item.name} onChange={(e) => updateItem(sectionKey, item.id, 'name', e.target.value)} placeholder="Item name" required />
                            </div>
                            <div className="form-group" style={{ flex: 1 }}>
                              <label>Qty</label>
                              <input type="number" min="1" className="form-control" value={item.quantity} onChange={(e) => updateItem(sectionKey, item.id, 'quantity', e.target.value)} />
                            </div>
                            {itemDetails[sectionKey].length > 1 && (
                              <button type="button" className="btn-remove" onClick={() => removeItem(sectionKey, item.id)} style={{ marginTop: 24 }}>
                                Remove
                              </button>
                            )}
                          </div>
                        ))}
                        <button type="button" className="btn-secondary" onClick={() => addItem(sectionKey)} style={{ marginTop: 12 }}>
                          Add More
                        </button>
                      </div>
                    ))}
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
                      <p style={{ margin: '8px 0 0', color: '#444' }}><strong>Price may be negotiable after discussing with our executing team.</strong></p>
                    </div>
                    <div style={{ marginBottom: 16 }}>
                      <h5>Basic Details</h5>
                      <p style={{ margin: 3 }}>Name: {basicDetails.fullName || '-'}</p>
                      <p style={{ margin: 3 }}>Phone: {basicDetails.phone || '-'}</p>
                      <p style={{ margin: 3 }}>Whatsapp: {basicDetails.whatsapp || '-'}</p>
                      <p style={{ margin: 3 }}>Move Type: {basicDetails.type || '-'}</p>
                      <p style={{ margin: 3 }}>Pickup: {basicDetails.pickup || '-'}</p>
                      <p style={{ margin: 3 }}>Drop: {basicDetails.drop || '-'}</p>
                      <p style={{ margin: 3 }}>Date: {basicDetails.movingDate || '-'}</p>
                      <p style={{ margin: 3 }}>Size: {basicDetails.size || '-'}</p>
                    </div>
                    <div style={{ marginBottom: 24 }}>
                      <h5>Selected Items</h5>
                      {Object.entries(itemDetails).map(([section, items]) => (
                        <div key={section} style={{ marginBottom: 8 }}>
                          <strong>{section === 'living' ? 'Living Room' : section === 'others' ? 'Others' : section.charAt(0).toUpperCase() + section.slice(1)}:</strong>
                          <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
                            {items.map((item) => (
                              <li key={item.id} style={{ lineHeight: '1.4rem' }}>
                                {item.name || '(Unnamed)'} {item.feature ? `(${item.feature})` : ''} - {item.quantity} x ₹{item.unitPrice}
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
            <h2 className="section-title">Why LeoShift in {city.name}?</h2>
          </div>
          <div className="why-grid">
            <div className="why-card">
              <div className="service-icon">🛡️</div>
              <h3 className="service-title">100% Insured</h3>
              <p className="service-desc" style={{ marginBottom: 0 }}>Every move comes with full transit insurance. Complete peace of mind.</p>
            </div>
            <div className="why-card">
              <div className="service-icon">💰</div>
              <h3 className="service-title">Transparent Pricing</h3>
              <p className="service-desc" style={{ marginBottom: 0 }}>No hidden fees or surprise charges. What we quote is what you pay.</p>
            </div>
            <div className="why-card">
              <div className="service-icon">⚡</div>
              <h3 className="service-title">Fast Response</h3>
              <p className="service-desc" style={{ marginBottom: 0 }}>We confirm your booking and assign a crew within minutes of request.</p>
            </div>
          </div>
        </div>
      </section>

      {/* SEO City Content */}
      <section className="seo-section" style={{ padding: '80px 0', background: 'var(--bg-dark)' }}>
        <div className="container" style={{ maxWidth: 800 }}>
          <h2 className="section-title" style={{ fontSize: '2rem', marginBottom: 24, textAlign: 'center' }}>
            Best Packers and Movers in {city.name}
          </h2>
          <div style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: '15px' }}>
            <p style={{ marginBottom: 16 }}>
              Looking for the <strong>quickest and affordable in {city.name}</strong>? LeoShift provides top-rated relocation services tailored for both residential and commercial needs. As the leading shifting experts, we ensure a hassle-free, fully insured, and secure moving experience.
            </p>
            <p>
              Whether you are relocating locally within {city.desc.split(',')[0]} or planning an intercity move, choosing the <em>best packer and mover in {city.name}</em> is essential. Our background-verified staff and modern transport fleet guarantee your belongings are in safe hands from start to finish.
            </p>
            <ul style={{ 
              display: 'flex', 
              flexWrap: 'wrap', 
              gap: '12px', 
              marginTop: '24px', 
              padding: 0, 
              listStyle: 'none' 
            }}>
              {[
                `Packers and Movers in ${city.state}`,
                `Best Packers & Movers in ${city.state}`,
                `Affordable Movers in ${city.state}`,
                `Home Shifting in ${city.state}`,
                `Top Relocation Services ${city.state}`
              ].map((keyword, i) => (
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
