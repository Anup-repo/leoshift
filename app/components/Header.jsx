'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const closeMobile = () => setMobileOpen(false);

  return (
    <>
      <header className={`header${scrolled ? ' scrolled' : ''}`}>
        <div className="container">
          <nav>
            <Link href="/" className="nav-logo" aria-label="LeoShift Home">
              <Image src="/img/logo.png" alt="LeoShift Logo" width={160} height={48} style={{ height: 48, width: 'auto', objectFit: 'contain' }} priority />
            </Link>

            <ul className="nav-links">
              <li><Link href="/#services">Services</Link></li>
              <li><Link href="/blog">Blog</Link></li>
              <li><Link href="/about">About Us</Link></li>
              <li><Link href="/support">Support</Link></li>
            </ul>

            <div className="nav-cta">
              <Link href="/#cities" className="btn-primary">Book Now</Link>
            </div>

            <button
              className={`menu-toggle${mobileOpen ? ' open-toggle' : ''}`}
              aria-label="Toggle menu"
              onClick={() => setMobileOpen(!mobileOpen)}
              style={{ position: 'relative', zIndex: 1001 }}
            >
              {mobileOpen ? (
                <span style={{ fontSize: '28px', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'none', height: 'auto', width: 'auto' }}>✕</span>
              ) : (
                <><span /><span /><span /></>
              )}
            </button>
          </nav>
        </div>
      </header>

      {/* Mobile nav overlay */}
      <div className={`mobile-nav${mobileOpen ? ' open' : ''}`}>
        <Link href="/#services" onClick={closeMobile}>Services</Link>
        <Link href="/blog" onClick={closeMobile}>Blog</Link>
        <Link href="/about" onClick={closeMobile}>About Us</Link>
        <Link href="/support" onClick={closeMobile}>Support</Link>
        <Link href="/#cities" className="btn-primary" style={{ marginTop: 12 }} onClick={closeMobile}>
          Book Now
        </Link>
      </div>
    </>
  );
}
