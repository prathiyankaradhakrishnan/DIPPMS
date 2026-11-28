import { useState } from 'react';
import { Link } from 'react-router-dom';
import FeatureCard from '../components/FeatureCard';
import HowItWorksModal from '../components/HowItWorksModal';
import {
  StatsSection, HowItWorks, Testimonials, PricingPreview,
  TrustedBy, NewsletterForm, ContactSection, FaqTeaser, FinalCta,
} from '../components/home/HomeExtras';
import './Home.css';

const FEATURES = [
  { icon: '⚡', title: 'Real-time sync', description: 'Every change reflects across your team instantly, no refresh needed.' },
  { icon: '🛡', title: 'Secure by default', description: 'Role-based access and encrypted storage baked into every workspace.' },
  { icon: '📊', title: 'Live insights', description: 'Dashboards that update as your data changes, not once a day.' },
  { icon: '🔧', title: 'Built to extend', description: 'A clean API and component library so you can shape it your way.' },
];

export default function Home() {
  const [showWalkthrough, setShowWalkthrough] = useState(false);

  return (
    <>
      {showWalkthrough && <HowItWorksModal onClose={() => setShowWalkthrough(false)} />}

      {/* 1. Hero banner */}
      <section className="hero-banner">
        <div className="hero-orbit" aria-hidden="true">
          <span className="forge-shard forge-shard-ring hero-orbit-ring" />
          <span className="forge-shard forge-shard-diamond hero-orbit-diamond" />
          <span className="forge-shard forge-shard-hex hero-orbit-hex" />
          <span className="hero-sweep" />
        </div>
        <div className="hero-banner-content hero-banner-split">
          <div>
            <p className="eyebrow">Forge platform</p>
            <h1 className="hero-title" style={{ fontSize: '2.8rem', marginTop: '0.5rem', maxWidth: 640 }}>
              Tools that feel like they were <span className="aurora-text">built just for you</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', maxWidth: 520, marginTop: '1rem', lineHeight: 1.6 }}>
              Forge gives your team a single place to plan, track, and ship work —
              without the clutter of tools that try to do everything.
            </p>
            <div className="hero-cta-row">
              <Link to="/register" className="btn btn-primary">Get started free</Link>
              <button type="button" className="btn btn-ghost" onClick={() => setShowWalkthrough(true)}>
                ▶ See how it works
              </button>
            </div>
          </div>

          <div className="hero-core" aria-hidden="true">
            <div className="hero-core-ring hero-core-ring-1" />
            <div className="hero-core-ring hero-core-ring-2" />
            <div className="hero-core-orb" />
            <span className="hero-core-tag" style={{ '--tx': '-70px', '--ty': '-58px' }}>Patent</span>
            <span className="hero-core-tag" style={{ '--tx': '78px', '--ty': '-20px' }}>Trademark</span>
            <span className="hero-core-tag" style={{ '--tx': '-40px', '--ty': '72px' }}>Renewal</span>
          </div>
        </div>
      </section>

      {/* 2. Feature cards */}
      <section className="home-section">
        <div className="page-container">
          <div className="feature-grid">
            {FEATURES.map((f) => (
              <FeatureCard key={f.title} {...f} />
            ))}
          </div>
        </div>
      </section>

      {/* 3. Stats */}
      <StatsSection />

      {/* 4. How it works */}
      <HowItWorks onWatch={() => setShowWalkthrough(true)} />

      {/* 5. Testimonials */}
      <Testimonials />

      {/* 6. Pricing preview */}
      <PricingPreview />

      {/* 7. Trusted by */}
      <TrustedBy />

      {/* 8. Newsletter form */}
      <NewsletterForm />

      {/* 8b. Contact form */}
      <ContactSection />

      {/* 9. FAQ teaser */}
      <FaqTeaser />

      {/* 10. Final CTA */}
      <FinalCta />
    </>
  );
}
