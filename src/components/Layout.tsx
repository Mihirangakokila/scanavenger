import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { AuthModals } from './AuthModals';
import { useStore } from '../context/StoreContext';
import { applyRouteSeo, setPageJsonLd } from '../utils/seo';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname, hash } = useLocation();
  const { toastMessage } = useStore();

  useEffect(() => {
    setPageJsonLd(null);
    const id = window.setTimeout(() => {
      applyRouteSeo({ pathname });
    }, 0);
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return () => window.clearTimeout(id);
      }
    }
    window.scrollTo({ top: 0 });
    return () => window.clearTimeout(id);
  }, [pathname, hash]);

  return (
    <>
      <a href="#main-content" className="sa-skip-link">
        Skip to main content
      </a>
      <Header />
      <main id="main-content" tabIndex={-1} className="sa-main">
        {children}
      </main>
      <Footer />
      <AuthModals />
      {toastMessage && (
        <div className="sa-toast" role="status" aria-live="polite">
          <span>{toastMessage}</span>
          <Link to="/new-cart/">View cart</Link>
        </div>
      )}
    </>
  );
};
