export default function RefundPage() {
  return (
    <>
      <section className="booking-hero" style={{ paddingBottom: '60px' }}>
        <div className="container" style={{ maxWidth: '800px' }}>
          <span className="section-tag" style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none' }}>Legal</span>
          <h1 className="section-title">Cancellation & Refund Policy</h1>
          <p className="section-subtitle" style={{ margin: '0 auto', color: 'rgba(255,255,255,0.8)' }}>
            Last updated: March 15, 2024
          </p>
        </div>
      </section>

      <section style={{ padding: '80px 0', background: 'var(--bg-dark)' }}>
        <div className="container" style={{ maxWidth: '800px', fontSize: '1.05rem', lineHeight: '1.8', color: 'var(--text-secondary)' }}>
          <div style={{ background: 'var(--bg-card)', padding: '40px', borderRadius: '16px' }}>
            <h3 className="service-title" style={{ fontSize: '1.5rem', marginBottom: '16px' }}>1. Cancellation by User</h3>
            <p style={{ marginBottom: '24px' }}>
              You may cancel your booking without penalty up to 48 hours before the scheduled pickup time. In such cases, full refunds for any advance payments will be credited back to the original method of payment within 5-7 business days.
            </p>
            <p style={{ marginBottom: '24px' }}>
              Cancellations made between 24 and 48 hours of the scheduled pickup time will incur a 20% cancellation fee, deducted from the advance payment. Cancellations within 24 hours of the scheduled move are strictly non-refundable due to the logistical costs incurred for deploying labor and vehicles.
            </p>
            
            <h3 className="service-title" style={{ fontSize: '1.5rem', marginBottom: '16px', marginTop: '32px' }}>2. Cancellation by LeoShift</h3>
            <p style={{ marginBottom: '24px' }}>
              We reserve the right to cancel a booking in cases of natural disasters, impassable roadways, or major systemic failures without prior notice. Under these extremely rare circumstances, full refunds will be immediately initiated.
            </p>

            <h3 className="service-title" style={{ fontSize: '1.5rem', marginBottom: '16px', marginTop: '32px' }}>3. Damage Refunds</h3>
            <p style={{ marginBottom: '24px' }}>
              Refunds related to damaged items are processed solely via our transit insurance provider. Customers must document any damages immediately upon unpacking and submit a claim alongside photographic evidence within 48 hours of delivery.
            </p>
            
            <p style={{ fontSize: '0.9rem', marginTop: '40px', borderTop: '1px solid var(--border)', paddingTop: '20px' }}>
              For any refund-related disputes, please reach out to billing@leoshift.in.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
