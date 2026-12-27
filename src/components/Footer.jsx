export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <p className="footer-text">
          AGV × ALPINESTARS — Built with React + Canvas Scroll Engine
        </p>
        <p className="footer-hint">
          <span>
            <kbd>1</kbd> AGV
          </span>
          <span className="footer-hint-sep" aria-hidden="true">·</span>
          <span>
            <kbd>2</kbd> Alpinestars
          </span>
          <span className="footer-hint-sep" aria-hidden="true">·</span>
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> Disassembly Stages
          </span>
          <span className="footer-hint-sep" aria-hidden="true">·</span>
          <span>
            <kbd>Esc</kbd> Close Modal
          </span>
        </p>
      </div>
    </footer>
  );
}
