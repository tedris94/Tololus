import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export function PageLoader() {
  const location = useLocation();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setVisible(true);
    setProgress(18);

    const tick = window.setInterval(() => {
      setProgress((p) => (p >= 88 ? p : p + Math.random() * 12));
    }, 80);

    const done = window.setTimeout(() => {
      setProgress(100);
      window.setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 220);
    }, 420);

    window.scrollTo(0, 0);

    return () => {
      window.clearInterval(tick);
      window.clearTimeout(done);
    };
  }, [location.pathname, location.search]);

  if (!visible) return null;

  return (
    <div className="page-loader" aria-live="polite" aria-busy="true">
      <div className="page-loader__bar" style={{ width: `${progress}%` }} />
      <div className="page-loader__overlay">
        <div className="page-loader__spinner" aria-hidden="true" />
        <p className="page-loader__label">Loading</p>
      </div>
    </div>
  );
}
