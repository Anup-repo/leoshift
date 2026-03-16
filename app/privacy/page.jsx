export default function PrivacyPage() {
  return (
    <>
      <section className="booking-hero" style={{ paddingBottom: '60px' }}>
        <div className="container" style={{ maxWidth: '800px' }}>
          <span className="section-tag" style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none' }}>Legal</span>
          <h1 className="section-title">Privacy Policy</h1>
          <p className="section-subtitle" style={{ margin: '0 auto', color: 'rgba(255,255,255,0.8)' }}>
            Last updated: March 15, 2024
          </p>
        </div>
      </section>

      <section style={{ padding: '80px 0', background: 'var(--bg-dark)' }}>
        <div className="container" style={{ maxWidth: '800px', fontSize: '1.05rem', lineHeight: '1.8', color: 'var(--text-secondary)' }}>
          <div style={{ background: 'var(--bg-card)', padding: '40px', borderRadius: '16px' }}>
            <h3 className="service-title" style={{ fontSize: '1.5rem', marginBottom: '16px' }}>1. Information We Collect</h3>
            <p style={{ marginBottom: '24px' }}>
              We collect personal information that you voluntarily provide to us when you register on the LeoShift website, express an interest in obtaining information about us or our products and services, or when you contact us. The personal information that we collect depends on the context of your interactions with us and the website, the choices you make, and the products and features you use.
            </p>
            
            <h3 className="service-title" style={{ fontSize: '1.5rem', marginBottom: '16px', marginTop: '32px' }}>2. How We Use Your Information</h3>
            <p style={{ marginBottom: '24px' }}>
              We use personal information collected via our website for a variety of business purposes described below. We process your personal information for these purposes in reliance on our legitimate business interests, in order to enter into or perform a contract with you, with your consent, and/or for compliance with our legal obligations. We use the information we collect or receive to facilitate account creation, post testimonials, deliver and facilitate delivery of services to the user, and to respond to user inquiries/offer support to users.
            </p>

            <h3 className="service-title" style={{ fontSize: '1.5rem', marginBottom: '16px', marginTop: '32px' }}>3. Will Your Information Be Shared?</h3>
            <p style={{ marginBottom: '24px' }}>
              We only share information with your consent, to comply with laws, to provide you with services (such as sharing your address with our verified driver partners), to protect your rights, or to fulfill business obligations.
            </p>
            
            <p style={{ fontSize: '0.9rem', marginTop: '40px', borderTop: '1px solid var(--border)', paddingTop: '20px' }}>
              If you have questions or comments about this notice, you may email us at privacy@leoshift.in.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
