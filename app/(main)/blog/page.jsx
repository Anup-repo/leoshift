import Link from 'next/link';

export default function BlogIndex() {
  const allPosts = [
    {
      slug: 'home-shifting',
      title: 'Expert Home Shifting Guide',
      category: 'Tips & Tricks',
      desc: 'Tips and tricks for a hassle-free household relocation. Our professionals ensure all your items are safely moved.',
    },
    {
      slug: 'office-relocation',
      title: 'Seamless Office Relocation',
      category: 'Business Moves',
      desc: 'Minimize downtime. Learn how we manage IT equipment and bulky office furniture over a weekend.',
    },
    {
      slug: 'packing-unpacking',
      title: 'Professional Packing & Unpacking',
      category: 'Guides',
      desc: 'Why premium packing materials matter for your belongings.',
    },
    {
      slug: 'intercity-moves',
      title: 'Stress-free Intercity Shifting across India',
      category: 'Long Distance',
      desc: 'GPS-tracked dedicated trucks for your long-distance move.',
    },
    {
      slug: 'furniture-shifting',
      title: 'Safe Furniture Shifting',
      category: 'Tips & Tricks',
      desc: 'Dismantling, wrapping, and assembling your bulky furniture.',
    },
    {
      slug: 'warehouse-storage',
      title: 'Secure Warehouse & Storage',
      category: 'Storage',
      desc: 'Short-term and long-term storage facility for your household goods.',
    }
  ];

  return (
    <>
      <section className="booking-hero" style={{ paddingBottom: '60px' }}>
        <div className="container" style={{ maxWidth: '900px' }}>
          <span className="section-tag" style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none' }}>Resources</span>
          <h1 className="section-title">LeoShift Blog</h1>
          <p className="section-subtitle" style={{ margin: '0 auto', color: 'rgba(255,255,255,0.8)' }}>
            Guides, tips, and insights for an effortless moving experience.
          </p>
        </div>
      </section>

      <section style={{ padding: '80px 0', background: 'var(--bg-dark)' }}>
        <div className="container" style={{ maxWidth: '900px' }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '32px' }}>
            {allPosts.map((post) => (
              <Link key={post.slug} href={`/blog/${post.slug}`} style={{ textDecoration: 'none' }}>
                <div className="service-card" style={{ height: '100%', padding: '32px', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '12px' }}>
                    {post.category}
                  </div>
                  <h3 className="service-title" style={{ fontSize: '1.4rem', marginBottom: '16px' }}>{post.title}</h3>
                  <p className="service-desc" style={{ flexGrow: 1, marginBottom: '24px' }}>{post.desc}</p>
                  
                  <div style={{ color: 'var(--primary)', fontWeight: '600', marginTop: 'auto', display: 'flex', alignItems: 'center' }}>
                    Read Full Article <span style={{ marginLeft: '8px' }}>→</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

        </div>
      </section>
    </>
  );
}
