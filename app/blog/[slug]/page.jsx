import { notFound } from 'next/navigation';
import Link from 'next/link';
import { use } from 'react';

// Simple blog map for the services
const blogPosts = {
  'home-shifting': {
    title: 'Expert Home Shifting Guide',
    desc: 'Tips and tricks for a hassle-free household relocation. Our professionals ensure all your items, from fragile glassware to heavy furniture, are safely moved.',
    content: 'Home shifting can be stressful. With LeoShift, you get a full service: packing, moving, unpacking, and arranging. We provide high-quality boxes, bubble wrap, and specialized handling for fragile items.'
  },
  'office-relocation': {
    title: 'Seamless Office Relocation',
    desc: 'Minimize downtime. Learn how we manage IT equipment and bulky office furniture over a weekend.',
    content: 'Moving an entire office requires precision. LeoShift coordinates with your facility managers to ensure zero disruption to your business operations. Our trained staff handles electronics and documents safely.'
  },
  'packing-unpacking': {
    title: 'Professional Packing & Unpacking',
    desc: 'Why premium packing materials matter for your belongings.',
    content: 'We use 3-layer protective padding, corrugated sheets, and bubble wrap. Our unpackers ensure that your new home feels like home instantly by arranging everything as per your instructions.'
  },
  'intercity-moves': {
    title: 'Stress-free Intercity Shifting across India',
    desc: 'GPS-tracked dedicated trucks for your long-distance move.',
    content: 'Moving states? LeoShift provides end-to-end transport with direct point-to-point delivery. Real-time updates keep you informed every step of the way.'
  },
  'furniture-shifting': {
    title: 'Safe Furniture Shifting',
    desc: 'Dismantling, wrapping, and assembling your bulky furniture.',
    content: 'Our carpenters skillfully dismantle your beds, dining tables, and wardrobes. After reaching the destination, they reassemble them exactly where you want.'
  },
  'warehouse-storage': {
    title: 'Secure Warehouse & Storage',
    desc: 'Short-term and long-term storage facility for your household goods.',
    content: 'Need to store items for a few months? Our climate-controlled, 24/7 guarded warehousing solutions ensure your goods remain exactly as you left them.'
  }
};

export default function BlogPost({ params }) {
  const resolvedParams = use(params);
  const post = blogPosts[resolvedParams.slug];

  if (!post) {
    notFound();
  }

  return (
    <>
      <section className="booking-hero" style={{ paddingBottom: '60px' }}>
        <div className="container" style={{ maxWidth: '800px' }}>
          <span className="section-tag" style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none' }}>Blog Article</span>
          <h1 className="section-title" style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)' }}>{post.title}</h1>
          <p className="section-subtitle" style={{ margin: '0 auto', color: 'rgba(255,255,255,0.8)' }}>{post.desc}</p>
        </div>
      </section>

      <section style={{ padding: '80px 0', background: 'var(--bg-dark)' }}>
        <div className="container" style={{ maxWidth: '800px', fontSize: '1.1rem', lineHeight: '1.8', color: 'var(--text-secondary)' }}>
          <p style={{ marginBottom: '24px' }}>{post.content}</p>
          <p style={{ marginBottom: '40px' }}>
            Ready to experience the best packing and moving service? 
            LeoShift is committed to providing efficient and secure relocations.
          </p>
          
          <Link href="/#cities" className="btn-primary" style={{ padding: '14px 32px', fontSize: '1rem' }}>
            Book Your Move Now
          </Link>
          <Link href="/blog" className="btn-primary" style={{ padding: '14px 32px', fontSize: '1rem' }}>
            Read All Blogs
          </Link>
          <div style={{ marginTop: '20px' }}>
            <Link href="/#services" style={{ color: 'var(--primary)', fontWeight: '600' }}>
              ← Back to Services
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
