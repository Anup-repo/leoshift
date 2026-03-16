export default function TermsPage() {
  return (
    <>
      <section className="booking-hero" style={{ paddingBottom: '60px' }}>
        <div className="container" style={{ maxWidth: '800px' }}>
          <span className="section-tag" style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none' }}>Legal</span>
          <h1 className="section-title">Terms of Service</h1>
          <p className="section-subtitle" style={{ margin: '0 auto', color: 'rgba(255,255,255,0.8)' }}>
            Last updated: March 15, 2024
          </p>
        </div>
      </section>

      <section style={{ padding: '80px 0', background: 'var(--bg-dark)' }}>
        <div className="container" style={{ maxWidth: '800px', fontSize: '1.05rem', lineHeight: '1.8', color: 'var(--text-secondary)' }}>
          <div style={{ background: 'var(--bg-card)', padding: '40px', borderRadius: '16px' }}>
            <h3 className="service-title" style={{ fontSize: '1.5rem', marginBottom: '16px' }}>1. Agreement to Terms</h3>
            <p style={{ marginBottom: '24px' }}>
              These Terms of Use constitute a legally binding agreement made between you, whether personally or on behalf of an entity ("you") and LeoShift ("Company", "we", "us", or "our"), concerning your access to and use of the designated website as well as any other media form, mobile website, or connected mobile application related, linked, or otherwise connected thereto.
            </p>
            
            <h3 className="service-title" style={{ fontSize: '1.5rem', marginBottom: '16px', marginTop: '32px' }}>2. Pricing and Payments</h3>
            <p style={{ marginBottom: '24px' }}>
              The prices displayed on the website are estimates based on standard conditions. Final pricing is subject to visual inspection or exact inventory count by our booking manager. Once a final quote is given and accepted, no additional hidden charges will be applied unless the scope of the move changes (e.g. additional items or stops). Payments are required as per the schedule agreed upon during the booking confirmation.
            </p>

            <h3 className="service-title" style={{ fontSize: '1.5rem', marginBottom: '16px', marginTop: '32px' }}>3. Liability and Insurance</h3>
            <p style={{ marginBottom: '24px' }}>
              While we take extreme care during the transit of your belongings, unforeseen circumstances may arise. LeoShift offers transit insurance to cover damages directly caused by our handling or transport. Valuation of items and claims processes are governed by the specific insurance policy selected at the time of booking. Fragile items packed by the customer themselves may not be subject to full coverage.
            </p>
            
            <p style={{ fontSize: '0.9rem', marginTop: '40px', borderTop: '1px solid var(--border)', paddingTop: '20px' }}>
              For legal inquiries regarding these terms, contact legal@leoshift.in.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
