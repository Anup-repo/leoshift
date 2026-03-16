import Link from 'next/link';

export default function ServicesSection() {
  const services = [
    {
      id: 1,
      slug: 'home-shifting',
      title: 'Home Shifting',
      desc: 'Complete household relocation with professional packing, loading, transport, and unpacking services for a stress-free move.',
      icon: '🏠'
    },
    {
      id: 2,
      slug: 'office-relocation',
      title: 'Office Relocation',
      desc: 'Minimise downtime with our expert office moving team. We pack, label, move and set up your workspace efficiently.',
      icon: '🏢'
    },
    {
      id: 3,
      slug: 'packing-unpacking',
      title: 'Packing & Unpacking',
      desc: 'Heavy-duty packing materials and skilled packers ensure your valuables travel safely. We unpack & arrange too.',
      icon: '📦'
    },
    {
      id: 4,
      slug: 'intercity-moves',
      title: 'Intercity Moves',
      desc: 'Long distance relocation across India made easy. GPS tracked trucks and dedicated point-to-point support.',
      icon: '🚚'
    },
    {
      id: 5,
      slug: 'furniture-shifting',
      title: 'Furniture Shifting',
      desc: 'Expert dismantling and assembly of bulky furniture. Bubble wrapped to prevent any scratches during transit.',
      icon: '🛋️'
    },
    {
      id: 6,
      slug: 'warehouse-storage',
      title: 'Warehouse & Storage',
      desc: 'Secure, climate-controlled storage facilities for your goods. Flexible short-term and long-term storage options.',
      icon: '🏭'
    }
  ];

  return (
    <section id="services" className="services">
      <div className="container">
        <div className="services-header">
          <span className="section-tag">What We Do</span>
          <h2 className="section-title">Our Services</h2>
          <p className="section-subtitle">
            Professional, end-to-end moving services tailored to your needs — packed with care and delivered on time.
          </p>
        </div>

        <div className="services-grid">
          {services.map((svc) => (
            <div key={svc.id} className="service-card">
              <div className="service-icon">{svc.icon}</div>
              <h3 className="service-title">{svc.title}</h3>
              <p className="service-desc">{svc.desc}</p>
              <Link href={`/blog/${svc.slug}`} className="service-link">
                Read more <span className="arrow-btn">→</span>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
