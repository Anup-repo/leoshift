import Link from 'next/link';
import Image from 'next/image';

export default function CitiesSection() {
  const cities = [
    {
      id: 'odisha',
      name: 'Odisha',
      desc: 'Top-tier relocations across standard routes in Odisha state.',
      img: '/img/odisha.webp'
    },
    {
      id: 'bhubaneswar',
      name: 'Bhubaneswar',
      desc: 'Specialized local shifting within the capital city and suburbs.',
      img: '/img/odisha.webp' // Reuse image for now
    },
    {
      id: 'kolkata',
      name: 'Kolkata',
      desc: 'Seamless intercity moves from Odisha to the City of Joy.',
      img: '/img/kolkata.webp'
    }
  ];

  return (
    <section id="cities" className="cities">
      <div className="container">
        <div className="cities-header">
          <span className="section-tag">Where We Move</span>
          <h2 className="section-title">Select Your City</h2>
          <p className="section-subtitle">
            Choose your current city to view our specialized packing and moving services, transparent pricing, and to book your upcoming relocation.
          </p>
        </div>

        <div className="cities-grid">
          {cities.map((city) => (
            <Link key={city.id} href={`/${city.id}/booking`} className="city-card">
              <div className="city-img-wrap">
                <Image src={city.img} alt={city.name} width={100} height={100} />
              </div>
              <div className="city-name">{city.name}</div>
              <div className="city-desc">{city.desc}</div>
              <div className="city-arrow">→</div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
