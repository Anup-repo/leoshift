import Image from 'next/image';

export default function HeroSection() {
  return (
    <section className="hero">
      <div className="hero-bg" />
      <div className="hero-overlay" />
      <div className="container hero-content">
        <div className="hero-badge">⭐ Odisha&apos;s No. 1 Packers &amp; Movers</div>
        <h1 className="hero-title">
          Delivery Aapki, <br /><span className="highlight">Transport Hamara.</span>
        </h1>
        <p className="hero-subtitle">
          Experience stress-free relocation with LeoShift. Whether it&apos;s a local move or an intercity shift, our professional team ensures your belongings arrive safely and on time.
        </p>
        <div className="hero-actions">
          <a href="#cities" className="btn-primary btn-xl">Get a Free Quote</a>
          <a href="#services" className="btn-outline btn-xl">Explore Services</a>
        </div>

        <div className="hero-stats">
          <div className="hero-stat">
            <span className="num">10k+</span>
            <span className="label">Happy Customers</span>
          </div>
          <div className="hero-stat">
            <span className="num">25k+</span>
            <span className="label">Successful Trips</span>
          </div>
          <div className="hero-stat">
            <span className="num">98%</span>
            <span className="label">On-Time Delivery</span>
          </div>
        </div>
      </div>
    </section>
  );
}
