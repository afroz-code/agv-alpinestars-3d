import { useEffect, useRef } from 'react';
import { ArrowUpRight, X } from 'lucide-react';

const STORES = [
  {
    id: 'agv',
    name: 'AGV Official Store',
    subtitle: 'Explore the Pista GP RR & MotoGP Carbon Lineup',
    domain: 'agv.com',
    href: 'https://www.agv.com',
    accentClass: 'store-option--emerald',
    swatchClass: 'option-swatch--emerald',
  },
  {
    id: 'alpinestars',
    name: 'Alpinestars Official Store',
    subtitle: 'Explore the Supertech R10 & Racing Gear',
    domain: 'alpinestars.com',
    href: 'https://www.alpinestars.com',
    accentClass: 'store-option--red',
    swatchClass: 'option-swatch--red',
  },
];

export default function ExploreModal({ isOpen, onClose, activeHelmet }) {
  const closeBtnRef = useRef(null);
  const lastFocusedRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    lastFocusedRef.current = document.activeElement;
    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    }, 40);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      if (lastFocusedRef.current && typeof lastFocusedRef.current.focus === 'function') {
        lastFocusedRef.current.focus({ preventScroll: true });
      }
    };
  }, [isOpen, onClose]);

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      id="explore-modal-backdrop"
      className={`explore-modal-backdrop ${isOpen ? 'is-open' : ''}`}
      onClick={handleBackdropClick}
      aria-hidden={!isOpen}
    >
      <div
        id="explore-modal-dialog"
        className={`explore-modal-dialog glass-surface ${isOpen ? 'is-open' : ''} ${
          activeHelmet === 'agv' ? 'is-agv' : 'is-alpinestars'
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="explore-modal-title"
        aria-describedby="explore-modal-desc"
      >
        <div className="explore-modal-ambient" aria-hidden="true" />

        <button
          ref={closeBtnRef}
          type="button"
          id="explore-modal-close"
          className="explore-modal-close"
          onClick={onClose}
          aria-label="Close explore modal"
          tabIndex={isOpen ? 0 : -1}
        >
          <X size={18} strokeWidth={1.9} aria-hidden="true" />
        </button>

        <header className="explore-modal-header">
          <p className="explore-modal-eyebrow">Official Flagship Stores</p>
          <h2 id="explore-modal-title" className="explore-modal-title">
            Explore the Lineup
          </h2>
          <p id="explore-modal-desc" className="explore-modal-subtitle">
            Continue directly to the official manufacturer store for sizing, editions, and racing availability.
          </p>
        </header>

        <div className="explore-store-grid">
          {STORES.map((store) => (
            <a
              key={store.id}
              id={`explore-store-${store.id}`}
              href={store.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`store-option ${store.accentClass}`}
              tabIndex={isOpen ? 0 : -1}
            >
              <div className="store-option-top">
                <span className="store-option-badge">
                  <span className={`option-swatch ${store.swatchClass}`} aria-hidden="true" />
                  <span>{store.domain}</span>
                </span>
                <span className="store-option-arrow" aria-hidden="true">
                  <ArrowUpRight size={18} strokeWidth={2} />
                </span>
              </div>

              <div className="store-option-body">
                <h3 className="store-option-title">{store.name}</h3>
                <p className="store-option-subtitle">{store.subtitle}</p>
              </div>

              <span className="store-option-cta">Visit Official Store</span>
            </a>
          ))}
        </div>

        <p className="explore-modal-hint" aria-hidden="true">
          Opens in a new tab · Press Esc to close
        </p>
      </div>
    </div>
  );
}
