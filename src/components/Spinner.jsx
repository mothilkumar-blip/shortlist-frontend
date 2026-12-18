export default function Spinner({ label = 'Loading...', fullPage = false }) {
  return (
    <div className={fullPage ? 'spinner-page' : 'spinner-block'} role="status">
      <span className="spinner" />
      <span className="spinner-label">{label}</span>
    </div>
  );
}
