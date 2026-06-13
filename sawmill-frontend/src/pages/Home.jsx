import { useNavigate } from 'react-router-dom';
import {
  FiArrowRight, FiUpload, FiPackage, FiShield, FiCheckCircle
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import './Home.css';

const FEATURES = [
  {
    icon: '📐',
    title: 'Smart Plan Analysis',
    desc: 'Upload your house roof plan and enter dimensions. Our system automatically calculates all required wood components.',
  },
  {
    icon: '🪵',
    title: 'Wood Type Suggestions',
    desc: 'Get precise recommendations for each roof component — beams, rafters, kurupa, and more — with the right wood species.',
  },
  {
    icon: '📦',
    title: 'Live Inventory Check',
    desc: "Instantly see which wood types are available at the sawmill and whether they're sufficient for your project.",
  },
  {
    icon: '✅',
    title: 'Easy Ordering',
    desc: 'Submit your wood requirement order directly to the sawmill and track its status in real-time.',
  },
];

const WOOD_PARTS = [
  { part: 'Underwood (යටි බෝඩ)', woods: 'Actoniya Wood, Sapu Wood' },
  { part: 'Beams (බීම්)', woods: 'Kempas Wood' },
  { part: 'Rafters (රාෆ්ටර්)', woods: 'Kempas Wood' },
  { part: 'Poles of Two (කනු)', woods: 'Mahogany Wood, Lunumidella, Sapu Wood' },
  { part: 'Wood Under Tops (කොනේ යට)', woods: 'Actoniya Wood' },
  { part: 'Kurupa (කූරුප)', woods: 'Mahogany Wood, Kempas Wood' },
];

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCTA = () => {
    if (!user) navigate('/login');
    else if (user.role === 'admin') navigate('/admin');
    else navigate('/dashboard');
  };

  return (
    <div className="home-page">
      {/* Hero */}
      <section className="hero wood-texture">
        <div className="hero-glow" />
        <div className="hero-content fade-up">
          <div className="hero-badge">
            <FiCheckCircle />
            Sri Lanka's Smart Sawmill Platform
          </div>
          <h1 className="hero-title">
            Build Your Roof with the
            <span className="hero-highlight"> Right Wood</span>
          </h1>
          <p className="hero-desc">
            Upload your house plan, get precise wood requirements for every roof component,
            and check real-time availability at our sawmill — all in one place.
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary btn-lg" onClick={handleCTA} id="cta-main">
              <FiUpload /> Upload Your Plan <FiArrowRight />
            </button>
            <a href="#wood-guide" className="btn btn-secondary btn-lg">
              <FiPackage /> View Wood Guide
            </a>
          </div>
        </div>
        <div className="hero-visual fade-in">
          <div className="hero-card">
            <div className="hero-card-title">🏠 Roof Components</div>
            {WOOD_PARTS.map((item, i) => (
              <div className="hero-card-row" key={i}>
                <span className="hcr-part">{item.part}</span>
                <span className="hcr-wood">{item.woods}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="section-header">
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle">From plan upload to wood delivery — we make it simple</p>
        </div>
        <div className="grid-4">
          {FEATURES.map((f, i) => (
            <div className="feature-card card fade-up" key={i} style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="feature-icon">{f.icon}</div>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Wood Guide */}
      <section className="wood-guide-section" id="wood-guide">
        <div className="section-header">
          <h2 className="section-title">🪵 Roof Wood Guide</h2>
          <p className="section-subtitle">Recommended wood types for each roof structural component</p>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Roof Component</th>
                <th>Accepted Wood Types</th>
              </tr>
            </thead>
            <tbody>
              {WOOD_PARTS.map((item, i) => (
                <tr key={i}>
                  <td><strong>{item.part}</strong></td>
                  <td>
                    {item.woods.split(',').map((w, j) => (
                      <span key={j} className="badge badge-neutral" style={{ marginRight: '0.4rem', marginBottom: '0.3rem' }}>
                        {w.trim()}
                      </span>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="cta-banner">
        <div className="cta-inner">
          <div>
            <h2>Ready to start your build?</h2>
            <p>Upload your house plan and get instant wood suggestions.</p>
          </div>
          <button className="btn btn-primary btn-lg" onClick={handleCTA} id="cta-banner-btn">
            Get Started <FiArrowRight />
          </button>
        </div>
      </section>
    </div>
  );
}
