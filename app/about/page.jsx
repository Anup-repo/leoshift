import Link from 'next/link';

export default function AboutPage() {
  return (
    <>
      <section className="booking-hero" style={{ paddingBottom: '60px' }}>
        <div className="container" style={{ maxWidth: '800px' }}>
          <span className="section-tag" style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none' }}>About Us</span>
          <h1 className="section-title">Who We Are</h1>
          <p className="section-subtitle" style={{ margin: '0 auto', color: 'rgba(255,255,255,0.8)' }}>
            India's most trusted partner for stress-free relocations.
          </p>
        </div>
      </section>

      <section style={{ padding: '80px 0', background: 'var(--bg-dark)' }}>
        <div className="container" style={{ maxWidth: '800px', fontSize: '1.1rem', lineHeight: '1.8', color: 'var(--text-secondary)' }}>
          <h3 className="service-title" style={{ fontSize: '1.5rem', marginTop: '20px' }}>Our Mission</h3>
          <p style={{ marginBottom: '24px' }}>
            At LeoShift, our mission is to reinvent the packing and moving industry by injecting transparency, professionalism, and advanced technology into every step of the relocation process. We understand that moving can be one of life's most stressful events, and we are here to shoulder that burden for you.
          </p>
          
          <h3 className="service-title" style={{ fontSize: '1.5rem', marginTop: '40px' }}>Why We Started</h3>
          <p style={{ marginBottom: '24px' }}>
            Founded to solve the problem of unreliable movers and hidden costs, LeoShift began with a small fleet in Bhubaneswar and has now grown to serve multiple major cities across India. We believe that a promise made is a promise kept, which is why 98% of our deliveries are on-time.
          </p>

          <div style={{ marginTop: '60px', padding: '40px', background: 'var(--bg-card)', borderRadius: '16px', textAlign: 'center' }}>
            <h3 className="service-title" style={{ fontSize: '1.5rem' }}>Ready to ship with us?</h3>
            <Link href="/#cities" className="btn-primary" style={{ marginTop: '20px' }}>Get a Free Quote Now</Link>
          </div>
        </div>
      </section>
    </>
  );
}
