import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';

export default function BackToTopButton({ onReassemble, activeHelmet }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const specsEl = document.getElementById('specs');
      if (!specsEl) {
        setVisible(window.scrollY > window.innerHeight * 2.6);
        return;
      }
      const rect = specsEl.getBoundingClientRect();
      // Reveal cleanly once the Specs section enters the upper two-thirds of viewport
      setVisible(rect.top < window.innerHeight * 0.72);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const isAgv = activeHelmet === 'agv';

  return (
    <button
      type="button"
      id="back-to-top-btn"
      className={`back-to-top glass-surface ${isAgv ? 'is-agv' : 'is-alpinestars'} ${
        visible ? 'is-visible' : ''
      }`}
      onClick={onReassemble}
      aria-label="Back to top and reassemble helmets"
      tabIndex={visible ? 0 : -1}
    >
      <RotateCcw size={14} strokeWidth={2.1} aria-hidden="true" />
      <span>Reassemble</span>
    </button>
  );
}
