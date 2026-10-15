export default function ReviewsSection() {
  const reviews = [
    { id: 1, name: 'Ramesh Kumar', loc: 'Odisha to Bangalore', text: 'Excellent service! The team was very professional and handled all my fragile items with care. Nothing was broken. Highly recommended!', rating: 5 },
    { id: 2, name: 'Priya Sharma', loc: 'Local shifting in BBSR', text: 'I booked LeoShift for moving within Bhubaneswar. They arrived on time, packed everything within 2 hours, and shifted seamlessly.', rating: 5 },
    { id: 3, name: 'Sanjay Mishra', loc: 'Kolkata to Delhi', text: 'Very transparent pricing. No hidden charges at the end of the trip. The customer support kept me updated about the truck location.', rating: 4 },
    { id: 4, name: 'Anita Das', loc: 'Cuttack to Pune', text: 'Their car transport service is top-notch. My sedan reached Pune without a single scratch. Completely satisfied with LeoShift.', rating: 5 },
    { id: 5, name: 'Vikram Singh', loc: 'Office Relocation', text: 'We moved our 50-employee office over the weekend. They managed the IT equipment and furniture perfectly. Zero downtime for our business!', rating: 5 },
    { id: 6, name: 'Neha Gupta', loc: 'Puri to Hyderabad', text: 'Polite staff and very hard working. They brought enough bubble wrap and carton boxes. Made my shifting completely stress-free.', rating: 5 },
  ];

  return (
    <section className="reviews">
      <div className="container">
        <div className="reviews-header">
          <span className="section-tag">Testimonials</span>
          <h2 className="section-title">What Our Customers Say</h2>
          <p className="section-subtitle">Real experiences from people who trusted LeoShift with their relocation journey.</p>
        </div>

        <div className="reviews-grid">
          {reviews.map((rev) => (
            <div key={rev.id} className="review-card">
              <div className="review-quote">&quot;</div>
              <div className="stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className={i < rev.rating ? 'star' : 'star-dim'}>★</span>
                ))}
              </div>
              <p className="review-text">&quot;{rev.text}&quot;</p>
              <div className="reviewer">
                <div className="reviewer-avatar">{rev.name.charAt(0)}</div>
                <div>
                  <div className="reviewer-name">{rev.name}</div>
                  <div className="reviewer-location">{rev.loc}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
