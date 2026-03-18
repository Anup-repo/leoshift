'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function CitiesSection() {
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (showModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [showModal]);

  const extraCities = [
    'Chennai', 'Coimbatore', 'Ahmedabad', 'Bangalore', 'Chandigarh', 
    'Delhi', 'Hyderabad', 'Indore', 'Jaipur', 'Kanpur', 
    'Kochi', 'Lucknow', 'Ludhiana', 'Mumbai', 'Nagpur', 
    'Nashik', 'Pune', 'Surat', 'Trivandrum', 'Vadodara', 'Visakhapatnam'
  ];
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
          
          <div className="city-card" onClick={() => setShowModal(true)} style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', background: 'var(--bg-card)' }}>
             <div style={{ fontSize: '36px', marginBottom: '16px' }}>🌍</div>
             <div className="city-name">Didn't find your city?</div>
             <div className="city-desc">Click here to view all operational cities</div>
             <div className="city-arrow" style={{ marginTop: 'auto' }}>→</div>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="city-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="city-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="city-modal-header">
              <h3>Choose your city</h3>
              <button className="city-modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="city-modal-grid">
              {extraCities.map((city, idx) => (
                <Link key={idx} href={`/${city.toLowerCase()}/booking`} className="city-modal-item" onClick={() => setShowModal(false)}>
                  <div className="city-modal-icon">
                    <div className="city-modal-img-wrapper" style={{ width: '64px', height: '64px', margin: '0 auto', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                      <Image src="/img/kolkata.webp" alt={city} width={64} height={64} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  </div>
                  <div className="city-modal-name" style={{ textAlign: 'center' }}>{city}</div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
