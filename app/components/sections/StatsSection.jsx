'use client';

import { useEffect, useState, useRef } from 'react';

function Counter({ end, duration = 2000, suffix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        let startTimestamp = null;
        const step = (timestamp) => {
          if (!startTimestamp) startTimestamp = timestamp;
          const progress = Math.min((timestamp - startTimestamp) / duration, 1);
          setCount(Math.floor(progress * end));
          if (progress < 1) {
            window.requestAnimationFrame(step);
          }
        };
        window.requestAnimationFrame(step);
        observer.disconnect();
      }
    });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end, duration]);

  return <span ref={ref} className="num">{count}{suffix}</span>;
}

export default function StatsSection() {
  return (
    <section className="stats">
      <div className="container">
        <div className="stats-grid">
          <div className="stat-item">
            <Counter end={10} suffix="K+" />
            <div className="stat-label">Happy Customers</div>
          </div>
          <div className="stat-item">
            <Counter end={25} suffix="K+" />
            <div className="stat-label">Successful Trips</div>
          </div>
          <div className="stat-item">
            <Counter end={3} suffix="" />
            <div className="stat-label">Cities Covered</div>
          </div>
          <div className="stat-item">
            <Counter end={500} suffix="+" />
            <div className="stat-label">Tonnes Shifted</div>
          </div>
          <div className="stat-item">
            <Counter end={98} suffix="%" />
            <div className="stat-label">On-Time Delivery</div>
          </div>
        </div>
      </div>
    </section>
  );
}
