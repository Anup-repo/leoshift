export default function ContactPage() {
  return (
    <>
      <section className="booking-hero" style={{ paddingBottom: '60px' }}>
        <div className="container" style={{ maxWidth: '800px' }}>
          <span className="section-tag" style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none' }}>Contact Us</span>
          <h1 className="section-title">Get in Touch</h1>
          <p className="section-subtitle" style={{ margin: '0 auto', color: 'rgba(255,255,255,0.8)' }}>
            We're here to answer any questions you may have about your relocation.
          </p>
        </div>
      </section>

      <section style={{ padding: '80px 0', background: 'var(--bg-dark)' }}>
        <div className="container" style={{ maxWidth: '800px' }}>
          <div className="form-row" style={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 1fr) 2fr', gap: '40px', alignItems: 'start' }}>
            
            <div className="contact-info" style={{ background: 'var(--bg-card)', padding: '32px', borderRadius: '16px' }}>
              <h3 className="service-title" style={{ fontSize: '1.2rem', marginBottom: '24px' }}>Headquarters</h3>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '24px' }}>
                <strong>LeoShift Packers & Movers</strong><br />
                Plot No. 45, Industrial Estate,<br />
                Patia, Bhubaneswar,<br />
                Odisha - 751024
              </div>

              <h3 className="service-title" style={{ fontSize: '1.2rem', marginBottom: '12px' }}>Call Us</h3>
              <div style={{ color: 'var(--primary)', fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '24px' }}>
                +91 98765 43210
              </div>

              <h3 className="service-title" style={{ fontSize: '1.2rem', marginBottom: '12px' }}>Email</h3>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                support@leoshift.in
              </div>
            </div>

            <div className="contact-form" style={{ background: 'var(--bg-card)', padding: '32px', borderRadius: '16px' }}>
              <h3 className="service-title" style={{ fontSize: '1.5rem', marginBottom: '24px' }}>Send a Message</h3>
              <form>
                <div className="form-group" style={{ marginBottom: '16px' }}>
                  <label>Name</label>
                  <input type="text" className="form-control" placeholder="Your name" style={{ width: '100%', padding: '12px', background: 'var(--bg-dark)', border: '1px solid var(--border)', color: 'white', borderRadius: '8px' }} />
                </div>
                <div className="form-group" style={{ marginBottom: '16px' }}>
                  <label>Email Address</label>
                  <input type="email" className="form-control" placeholder="you@example.com" style={{ width: '100%', padding: '12px', background: 'var(--bg-dark)', border: '1px solid var(--border)', color: 'white', borderRadius: '8px' }} />
                </div>
                <div className="form-group" style={{ marginBottom: '24px' }}>
                  <label>Message</label>
                  <textarea className="form-control" rows="4" placeholder="How can we help?" style={{ width: '100%', padding: '12px', background: 'var(--bg-dark)', border: '1px solid var(--border)', color: 'white', borderRadius: '8px', resize: 'vertical' }}></textarea>
                </div>
                <button type="button" className="btn-primary" style={{ width: '100%', padding: '14px', fontSize: '1rem' }}>Submit Message</button>
              </form>
            </div>

          </div>
        </div>
      </section>
    </>
  );
}
