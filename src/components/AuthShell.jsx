import Icon from './Icons';

// Shared two-column layout for the Login and Register pages.
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="auth-page">
      <section className="auth-hero">
        <div className="auth-brand">
          <span className="brand-mark">
            <Icon name="check" size={18} />
          </span>
          <span className="brand-name">ShortlistPro</span>
        </div>
        <div className="auth-hero-body">
          <h1>Candidate Shortlisting Management System</h1>
          <p>Review applications, move candidates through a fixed hiring flow, and keep HR informed in real time.</p>
          <ol className="flow">
            <li>
              <span className="flow-dot flow-applied" /> Applied
            </li>
            <li>
              <span className="flow-dot flow-shortlisted" /> Shortlisted
            </li>
            <li>
              <span className="flow-dot flow-rejected" /> Rejected
            </li>
          </ol>
        </div>
        <div className="auth-hero-foot">FSD-10 &middot; Full Stack Development</div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <h2>{title}</h2>
          <p className="auth-sub">{subtitle}</p>
          {children}
          {footer && <p className="auth-footer">{footer}</p>}
        </div>
      </section>
    </div>
  );
}
