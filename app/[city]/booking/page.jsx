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

  const handleSubmit = (e) => {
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
              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: 32 }}>
                  <h3 className="service-title" style={{ fontSize: '1.4rem' }}>Request Quote</h3>
                  <p className="service-desc" style={{ marginBottom: 0 }}>Fill in the details below to get an instant estimate.</p>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name</label>
                    <input type="text" className="form-control" placeholder="Ramesh Kumar" required />
                  </div>
                  <div className="form-group">
                    <label>Phone Number</label>
                    <input type="tel" className="form-control" placeholder="+91 98765 43210" required />
                  </div>
                </div>

                <div className="form-group">
                  <label>Type of Move</label>
                  <select className="form-control" required defaultValue="">
                    <option value="" disabled>Select service type</option>
                    <option value="home">Home Shifting</option>
                    <option value="office">Office Relocation</option>
                    <option value="vehicle">Vehicle Transport</option>
                    <option value="intercity">Intercity Shifting</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Pickup Address</label>
                  <input type="text" className="form-control" placeholder={`Current address in ${city.name}`} required />
                </div>

                <div className="form-group">
                  <label>Drop Address</label>
                  <input type="text" className="form-control" placeholder="Destination address" required />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Moving Date</label>
                    <input type="date" className="form-control" required />
                  </div>
                  <div className="form-group">
                    <label>Size / BHK</label>
                    <select className="form-control" required defaultValue="">
                      <option value="" disabled>Select size</option>
                      <option value="1bhk">1 BHK</option>
                      <option value="2bhk">2 BHK</option>
                      <option value="3bhk+">3 BHK+</option>
                      <option value="villa">Villa / Duplex</option>
                    </select>
                  </div>
                </div>

                <button type="submit" className="btn-primary form-submit" onClick={() => setStep(2)}>
                  Get My Free Quote 🚀
                </button>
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
