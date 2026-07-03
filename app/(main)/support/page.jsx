import Link from 'next/link';

export default function SupportPage() {
  return (
    <>
      <section className="booking-hero" style={{ paddingBottom: '60px' }}>
        <div className="container" style={{ maxWidth: '800px' }}>
          <span className="section-tag" style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none' }}>Help Center</span>
          <h1 className="section-title">How can we help?</h1>
          <p className="section-subtitle" style={{ margin: '0 auto', color: 'rgba(255,255,255,0.8)' }}>
            Find answers, track your move, or contact our support team.
          </p>
        </div>
      </section>

      <section style={{ padding: '80px 0', background: 'var(--bg-dark)' }}>
        <div className="container" style={{ maxWidth: '800px', fontSize: '1.1rem', lineHeight: '1.8', color: 'var(--text-secondary)' }}>
          <div className="services-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px', marginBottom: '60px' }}>
            <div className="service-card" style={{ padding: '30px' }}>
              <div className="service-icon" style={{ marginBottom: '16px', fontSize: '24px' }}>🚚</div>
              <h4 className="service-title">Track My Move</h4>
              <p className="service-desc" style={{ fontSize: '14px' }}>Get real-time updates on your active relocation.</p>
            </div>
            <Link href="/faq" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="service-card" style={{ padding: '30px', height: '100%' }}>
                <div className="service-icon" style={{ marginBottom: '16px', fontSize: '24px' }}>❓</div>
                <h4 className="service-title">FAQs</h4>
                <p className="service-desc" style={{ fontSize: '14px' }}>Browse our most frequently asked questions.</p>
              </div>
            </Link>
          </div>

          <h3 className="service-title" style={{ fontSize: '1.5rem' }}>Popular Articles</h3>
          <ul style={{ listStyle: 'none', padding: 0, marginTop: '20px' }}>
            <li style={{ padding: '16px 0', borderBottom: '1px solid var(--border)' }}>
              <Link href="/blog/home-shifting" style={{ color: 'var(--primary)', fontWeight: '600' }}>How to prepare your house for the moving day →</Link>
            </li>
            <li style={{ padding: '16px 0', borderBottom: '1px solid var(--border)' }}>
              <Link href="/blog/packing-unpacking" style={{ color: 'var(--primary)', fontWeight: '600' }}>Understanding our packing materials →</Link>
            </li>
            <li style={{ padding: '16px 0', borderBottom: '1px solid var(--border)' }}>
              <Link href="/refund" style={{ color: 'var(--primary)', fontWeight: '600' }}>Cancellation & Refund Policy →</Link>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
