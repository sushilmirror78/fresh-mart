import { Star, Quote, CheckCircle2 } from 'lucide-react';
import { TESTIMONIALS } from '../../data/catalog';

const TestimonialsSection = () => {
  return (
    <section className="section">
      <div className="container">
        <div className="section-header" style={{ justifyContent: 'center', textAlign: 'center' }}>
          <div>
            <span className="section-eyebrow">
              <CheckCircle2 size={14} /> Customer Stories
            </span>
            <h2 className="section-title">Loved by Neighborhood Shoppers</h2>
            <p className="section-subtitle">
              Real feedback from families who rely on Fresh Mart for daily groceries.
            </p>
          </div>
        </div>

        <div className="testimonial-grid">
          {TESTIMONIALS.map((item) => (
            <article key={item.id} className="testimonial-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div className="testimonial-stars" aria-label={`${item.rating} out of 5 stars`}>
                  {Array.from({ length: item.rating }).map((_, idx) => (
                    <Star key={idx} size={15} fill="#f59e0b" color="#f59e0b" />
                  ))}
                </div>
                <Quote size={18} color="var(--color-primary-soft)" />
              </div>

              <p className="testimonial-quote">“{item.quote}”</p>

              <div className="testimonial-author">
                <div>
                  <strong style={{ display: 'block', fontSize: 14.5 }}>{item.name}</strong>
                  <span style={{ fontSize: 12.5, color: 'var(--color-text-muted)' }}>
                    {item.location}
                  </span>
                </div>
                <span className="badge badge-green" style={{ fontSize: 11 }}>
                  {item.tag}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
