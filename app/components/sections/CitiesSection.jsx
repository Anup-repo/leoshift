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

  const stateCapitalMap = {
    odisha: 'Bhubaneswar',
    chhattisgarh: 'Raipur',
    westbengal: 'Kolkata',
    jharkhand: 'Ranchi',
    bihar: 'Patna',
    telangana: 'Hyderabad',
    andhrapradesh: 'Amaravati',
    tamilnadu: 'Chennai',
    maharashtra: 'Mumbai',
    kerala: 'Thiruvananthapuram',
    karnataka: 'Bengaluru',
    punjab: 'Chandigarh',
    goa: 'Panaji',
    rajasthan: 'Jaipur',
    uttarpradesh: 'Lucknow',
    haryana: 'Chandigarh',
    gujarat: 'Gandhinagar',
    madhyapradesh: 'Bhopal'
  };

  const extraCities = [
    {
      id: 'jharkhand',
      name: 'Jharkhand',
      desc: 'Comprehensive local and intercity moving services in Jharkhand.',
      img: '/img/jharkhand.webp'
    },
    {
      id: 'bihar',
      name: 'Bihar',
      desc: 'Reliable relocations within Bihar and to neighboring states.',
      img: '/img/bihar.webp'
    },
    {
      id: 'telangana',
      name: 'Telangana',
      desc: 'Comprehensive local and intercity moving services in Telangana.',
      img: '/img/telangana.webp'
    },
    {
      id: 'andhrapradesh',
      name: 'Andhra Pradesh',
      desc: 'Reliable relocations within Andhra Pradesh and to neighboring states.',
      img: '/img/andhrapradesh.webp'
    },
    {
      id: 'tamilnadu',
      name: 'Tamil Nadu',
      desc: 'Reliable relocations within Tamil Nadu and to neighboring states.',
      img: '/img/tamilnadu.webp'
    },
    {
      id: 'maharashtra',
      name: 'Maharashtra',
      desc: 'Reliable relocations within Maharashtra and to neighboring states.',
      img: '/img/maharashtra.webp'
    },
    {
      id: 'kerala',
      name: 'Kerala',
      desc: 'Reliable relocations within Kerala and to neighboring states.',
      img: '/img/kerala.webp'
    },
    {
      id: 'karnataka',
      name: 'Karnataka',
      desc: 'Reliable relocations within Karnataka and to neighboring states.',
      img: '/img/karnataka.webp'
    },
    {
      id: 'punjab',
      name: 'Punjab',
      desc: 'Reliable relocations within Punjab and to neighboring states.',
      img: '/img/punjab.webp'
    },
    {
      id: 'goa',
      name: 'Goa',
      desc: 'Reliable relocations within Goa and to neighboring states.',
      img: '/img/goa.webp'
    },
    {
      id: 'rajasthan',
      name: 'Rajasthan',
      desc: 'Reliable relocations within Rajasthan and to neighboring states.',
      img: '/img/rajasthan.webp'
    },
    {
      id: 'uttarpradesh',
      name: 'Uttar Pradesh',
      desc: 'Reliable relocations within Uttar Pradesh and to neighboring states.',
      img: '/img/up.webp'
    },
    {
      id: 'haryana',
      name: 'Haryana',
      desc: 'Reliable relocations within Haryana and to neighboring states.',
      img: '/img/haryana.webp'
    },
    {
      id: 'gujarat',
      name: 'Gujarat',
      desc: 'Reliable relocations within Gujarat and to neighboring states.',
      img: '/img/gujarat.webp'
    },
    {
      id: 'madhyapradesh',
      name: 'Madhya Pradesh',
      desc: 'Reliable relocations within Madhya Pradesh and to neighboring states.',
      img: '/img/madhyapradesh.webp'
    }
  ];

  const cities = [
    {
      id: 'odisha',
      name: 'Odisha',
      desc: 'Top-tier relocations across standard routes in Odisha state.',
      img: '/img/odisha.webp'
    },
    {
      id: 'chhattisgarh',
      name: 'Chhattisgarh',
      desc: 'Specialized local shifting within the capital city and suburbs.',
      img: '/img/chhatisgarh.webp'
    },
    {
      id: 'westbengal',
      name: 'West Bengal',
      desc: 'Seamless intercity moves from Odisha to the City of Joy.',
      img: '/img/kolkata.webp'
    }
  ];

  return (
    <section id="cities" className="cities">
      <div className="container">
        <div className="cities-header">
          <span className="section-tag">Where We Move</span>
          <h2 className="section-title">Select Your state</h2>
          <p className="section-subtitle">
            Choose your current state to view our specialized packing and moving services, transparent pricing, and to book your upcoming relocation.
          </p>
        </div>

        <div className="cities-grid">
          {cities.map((city) => {
            const capital = stateCapitalMap[city.id] || city.name;
            return (
              <Link key={city.id} href={`/${city.id}/booking`} className="city-card">
                <div className="city-img-wrap">
                  <Image src={city.img} alt={`Best packers & movers in ${capital}`} width={100} height={100} />
                </div>
                <div className="city-name">{city.name}</div>
                <div className="city-desc">{city.desc}</div>
                <div className="city-arrow">→</div>
              </Link>
            );
          })}
          
          <div className="city-card" onClick={() => setShowModal(true)} style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', background: 'var(--bg-card)' }}>
             <div style={{ fontSize: '36px', marginBottom: '16px' }}>🌍</div>
             <div className="city-name">Didn&apos;t find your city?</div>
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
              {extraCities.map((city) => (
                <Link key={city.id} href={`/${city.id}/booking`} className="city-modal-item" onClick={() => setShowModal(false)}>
                  <div className="city-modal-icon">
                    <div className="city-modal-img-wrapper" style={{ width: '64px', height: '64px', margin: '0 auto', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                      <Image src={city.img} alt={`Best packers & movers in ${stateCapitalMap[city.id] || city.name}`} width={64} height={64} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  </div>
                  <div className="city-modal-name" style={{ textAlign: 'center' }}>{city.name}</div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
