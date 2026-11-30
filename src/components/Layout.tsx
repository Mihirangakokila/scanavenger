import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { AuthModals } from './AuthModals';
import { useStore } from '../context/StoreContext';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname, hash } = useLocation();
  const { toastMessage } = useStore();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [pathname, hash]);

  return (
    <>
      <Header />
      <main className="sa-main">{children}</main>
      <Footer />
      <AuthModals />
      {toastMessage && (
        <div className="sa-toast" role="status">
          <span>{toastMessage}</span>
          <Link to="/new-cart/">View cart</Link>
        </div>
      )}
    </>
  );
};
