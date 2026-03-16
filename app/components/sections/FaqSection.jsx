'use client';

import { useState } from 'react';

export default function FaqSection() {
  const faqs = [
    { q: 'Why should I choose LeoShift over other movers?', a: 'LeoShift offers transparent pricing, 100% transit insurance, professional background-verified staff, and precise on-time delivery across all our operational cities. We prioritize the safety of your belongings above all else.' },
    { q: 'How does the booking process work?', a: 'Simply select your city, fill out the quick details form regarding your move, and our system or support agent will give you an instant quote. After confirming, we assign a dedicated moving crew to your location.' },
    { q: 'Are there any hidden charges in the final bill?', a: 'No, we believe in 100% transparent pricing. The quote you receive before booking is the final price you pay, provided your inventory and moving conditions match what was discussed.' },
    { q: 'Do you provide transit insurance?', a: 'Yes! Every move with LeoShift is fully insured against damages during transit. You can relax knowing your valuable items are completely covered from pick-up to drop-off.' },
    { q: 'Do I need to pack my own items?', a: 'Not at all. Our team comes fully equipped with premium packing materials (bubble wrap, corrugated boxes, wrapping film, etc.) and handles the packing, loading, and unloading for you.' },
    { q: 'Can you dismantle and reassemble my bed/AC/TV?', a: 'Yes, our crew includes trained professionals who will carefully dismantle your bulky furniture and electronic appliances, and reassemble them at your new destination.' },
  ];

  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section className="faq">
      <div className="container">
        <div className="faq-header">
          <span className="section-tag">Help Center</span>
          <h2 className="section-title">Frequently Asked Questions</h2>
          <p className="section-subtitle">Everything you need to know about our shifting process, pricing, and policies.</p>
        </div>

        <div className="faq-list">
          {faqs.map((faq, i) => (
            <div key={i} className={`faq-item ${openIdx === i ? 'open' : ''}`}>
              <div
                className="faq-question"
                onClick={() => setOpenIdx(openIdx === i ? -1 : i)}
              >
                <span>{faq.q}</span>
                <div className="faq-icon">+</div>
              </div>
              <div className="faq-answer">
                <div className="faq-answer-inner">{faq.a}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
