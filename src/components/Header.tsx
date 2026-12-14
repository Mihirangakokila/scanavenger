import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { User, X } from 'lucide-react';
import {
  BARCODE_SCANNERS_MENU,
  HELP_CENTER_MENU,
  REGIONS,
  SHOP_BY_INDUSTRY_MENU,
} from '../data/navigation';
import { useStore } from '../context/StoreContext';
import { AnnouncementBar } from './AnnouncementBar';
import { RegionCode } from '../types';

/* Exact live SVG #WDATCustomIconpackicon-Asset-44 from Oxygen master header */
const DropdownChevronSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 67 32"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M33.455 32c-0.815 0-1.571 0-2.385-0.175-6.4-0.815-11.113-5.527-19.665-14.138l-10.124-10.24c-1.687-1.745-1.687-4.48 0-6.167s4.48-1.687 6.167 0l10.182 10.24c7.156 7.215 11.113 11.229 14.545 11.636 0.873 0.116 1.687 0.116 2.56 0 3.433-0.465 7.389-4.422 14.545-11.636l10.182-10.24c1.687-1.687 4.48-1.745 6.167 0 1.687 1.687 1.745 4.48 0 6.167l-10.182 10.24c-8.553 8.611-13.207 13.324-19.665 14.138-0.756 0.116-1.571 0.175-2.385 0.175z" />
  </svg>
);

/* Exact SVG #Lineariconsicon-cart from live #-ou_minicart-397-39 */
const LinearCartSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M8 20c-1.103 0-2-0.897-2-2s0.897-2 2-2 2 0.897 2 2-0.897 2-2 2zM8 17c-0.551 0-1 0.449-1 1s0.449 1 1 1 1-0.449 1-1-0.449-1-1-1z" />
    <path d="M15 20c-1.103 0-2-0.897-2-2s0.897-2 2-2 2 0.897 2 2-0.897 2-2 2zM15 17c-0.551 0-1 0.449-1 1s0.449 1 1 1 1-0.449 1-1-0.449-1-1-1z" />
    <path d="M17.539 4.467c-0.251-0.297-0.63-0.467-1.039-0.467h-12.243l-0.099-0.596c-0.131-0.787-0.859-1.404-1.658-1.404h-1c-0.276 0-0.5 0.224-0.5 0.5s0.224 0.5 0.5 0.5h1c0.307 0 0.621 0.266 0.671 0.569l1.671 10.027c0.131 0.787 0.859 1.404 1.658 1.404h10c0.276 0 0.5-0.224 0.5-0.5s-0.224-0.5-0.5-0.5h-10c-0.307 0-0.621-0.266-0.671-0.569l-0.247-1.48 9.965-0.867c0.775-0.067 1.483-0.721 1.611-1.489l0.671-4.027c0.067-0.404-0.038-0.806-0.289-1.102zM16.842 5.404l-0.671 4.027c-0.053 0.316-0.391 0.629-0.711 0.657l-10.043 0.873-0.994-5.962h12.076c0.117 0 0.215 0.040 0.276 0.113s0.085 0.176 0.066 0.291z" />
  </svg>
);

/* Exact SVG #Lineariconsicon-chevron-down from live #-slide-menu-90-39 */
const MobileChevronSvg: React.FC<{ rotated?: boolean }> = ({ rotated }) => (
  <svg
    viewBox="0 0 20 20"
    fill="currentColor"
    aria-hidden="true"
    className={`sa-mobile-chevron ${rotated ? 'is-open' : ''}`}
  >
    <path d="M0 6c0-0.128 0.049-0.256 0.146-0.354 0.195-0.195 0.512-0.195 0.707 0l8.646 8.646 8.646-8.646c0.195-0.195 0.512-0.195 0.707 0s0.195 0.512 0 0.707l-9 9c-0.195 0.195-0.512 0.195-0.707 0l-9-9c-0.098-0.098-0.146-0.226-0.146-0.354z" />
  </svg>
);

const RegionFlagIcon: React.FC<{ code: RegionCode }> = ({ code }) => {
  const reg = REGIONS.find((r) => r.code === code) || REGIONS[0];
  return (
    <span
      className="sa-region-flag-bg"
      style={{ backgroundImage: `url('${reg.flagSrc}')` }}
      aria-hidden="true"
    />
  );
};

export const Header: React.FC = () => {
  const { cart, cartCount, subtotal, removeFromCart, setAuthModal, user, region, setRegion, formatPrice } =
    useStore();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [regionOpen, setRegionOpen] = useState(false);
  const [miniCartOpen, setMiniCartOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<Record<string, boolean>>({});
  const [hoveredIndustryGroup, setHoveredIndustryGroup] = useState<string | null>(null);
  const [hoveredHelpGroup, setHoveredHelpGroup] = useState<string | null>(null);

  const regionRef = useRef<HTMLDivElement>(null);
  const miniCartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setRegionOpen(false);
    setMiniCartOpen(false);
    setHoveredIndustryGroup(null);
    setHoveredHelpGroup(null);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (regionRef.current && !regionRef.current.contains(e.target as Node)) {
        setRegionOpen(false);
      }
      if (miniCartRef.current && !miniCartRef.current.contains(e.target as Node)) {
        setMiniCartOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setRegionOpen(false);
        setMiniCartOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const currentRegion = REGIONS.find((r) => r.code === region) || REGIONS[0];

  const toggleMobileGroup = (key: string) => {
    setMobileExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <>
      <header id="section-3-39" className="sa-fixed-top">
        <AnnouncementBar />
        <div id="div_block-445-39" className={`sa-header ${scrolled ? 'is-scrolled' : ''}`}>
          <div id="div_block-5-39" className="sa-header-inner">
            {/* LEFT COLUMN (#div_block-6-39): Hamburger (<=991px) + Brand Logo */}
            <div id="div_block-6-39" className="sa-header-left">
              <button
                type="button"
                className="sa-hamburger"
                style={{ visibility: mobileOpen ? 'hidden' : 'visible' }}
                aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((o) => !o)}
              >
                <span />
                <span />
                <span />
              </button>

              <Link to="/" id="link-115-39" className="sa-logo" aria-label="ScanAvenger Home">
                <img
                  id="image-9-39"
                  src="/media/us/2023/10/Blue-on-white-ScanAvenger-Logo-1-1-2.png"
                  alt="ScanAvenger"
                />
              </Link>
            </div>

            {/* CENTER COLUMN (#div_block-7-39): Main Desktop Pro Menu (#-pro-menu-262-39) */}
            <nav id="div_block-7-39" className="sa-header-center" aria-label="Main navigation">
              <ul id="menu-new-main-menu" className="sa-desktop-nav">
                {/* 1. Barcode Scanners */}
                <li id="menu-item-3095" className="sa-nav-item">
                  <Link to="/barcode-scanners/" className="sa-nav-link">
                    <span>Barcode Scanners</span>
                    <DropdownChevronSvg className="sa-nav-chevron" />
                  </Link>
                  <ul className="sa-dropdown sa-dropdown-scanners">
                    {BARCODE_SCANNERS_MENU.map((item) => (
                      <li key={item.label}>
                        <Link
                          to={item.to}
                          className={`sa-dropdown-link ${!item.icon ? 'sa-dropdown-link-centered' : ''}`}
                        >
                          {item.icon && (
                            <span className="sa-dropdown-icon-wrap">
                              <img
                                src={item.icon}
                                alt={item.label}
                                className="sa-dropdown-icon"
                              />
                            </span>
                          )}
                          <span>{item.label}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>

                {/* 2. Shop by Industry (.mega-industry) */}
                <li
                  id="menu-item-8869"
                  className="sa-nav-item sa-mega-industry"
                  onMouseLeave={() => setHoveredIndustryGroup(null)}
                >
                  <button type="button" className="sa-nav-link">
                    <span>Shop by Industry</span>
                    <DropdownChevronSvg className="sa-nav-chevron" />
                  </button>
                  <ul className="sa-dropdown sa-dropdown-mega">
                    {SHOP_BY_INDUSTRY_MENU.map((group) => (
                      <li
                        key={group.label}
                        className={`sa-nested-group ${
                          hoveredIndustryGroup === group.label ? 'is-hovered' : ''
                        }`}
                        onMouseEnter={() => setHoveredIndustryGroup(group.label)}
                      >
                        <button type="button" className="sa-nested-trigger">
                          <span>{group.label}</span>
                          <DropdownChevronSvg className="sa-nested-chevron" />
                        </button>
                        <ul className="sa-nested-flyout">
                          {group.items.map((sub) => (
                            <li key={sub.to}>
                              <Link to={sub.to} className="sa-nested-link">
                                {sub.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ul>
                </li>

                {/* 3. Help Center (.mega-industry) */}
                <li
                  id="menu-item-9134"
                  className="sa-nav-item sa-mega-industry"
                  onMouseLeave={() => setHoveredHelpGroup(null)}
                >
                  <Link to="/help/" className="sa-nav-link">
                    <span>Help Center</span>
                    <DropdownChevronSvg className="sa-nav-chevron" />
                  </Link>
                  <ul className="sa-dropdown sa-dropdown-mega">
                    {HELP_CENTER_MENU.map((group) => (
                      <li
                        key={group.label}
                        className={`sa-nested-group ${
                          hoveredHelpGroup === group.label ? 'is-hovered' : ''
                        }`}
                        onMouseEnter={() => setHoveredHelpGroup(group.label)}
                      >
                        <button type="button" className="sa-nested-trigger">
                          <span>{group.label}</span>
                          <DropdownChevronSvg className="sa-nested-chevron" />
                        </button>
                        <ul className="sa-nested-flyout">
                          {group.items.map((sub) => (
                            <li key={sub.to}>
                              <Link to={sub.to} className="sa-nested-link">
                                {sub.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ul>
                </li>

                {/* 4. Side-by-Side Comparison */}
                <li id="menu-item-7360" className="sa-nav-item">
                  <Link to="/side-by-side-comparison/" className="sa-nav-link">
                    <span>Side-by-Side Comparison</span>
                  </Link>
                </li>
              </ul>
            </nav>

            {/* RIGHT COLUMN (#div_block-8-39): Flag + Mini-Cart + Sign Up + Log In */}
            <div id="div_block-8-39" className="sa-header-right">
              {/* Official SVG Region Switcher (#-pro-menu-460-2877) */}
              <div className="sa-region-wrap" ref={regionRef}>
                <button
                  type="button"
                  className="sa-region-btn"
                  aria-label={`Select region (${currentRegion.label})`}
                  aria-expanded={regionOpen}
                  title={currentRegion.label}
                  onClick={() => {
                    setRegionOpen((o) => !o);
                    setMiniCartOpen(false);
                  }}
                >
                  <RegionFlagIcon code={currentRegion.code} />
                </button>
                {regionOpen && (
                  <div className="sa-region-menu" role="menu">
                    {REGIONS.map((r) => (
                      <button
                        key={r.code}
                        type="button"
                        role="menuitem"
                        className={`sa-region-opt ${r.code === region ? 'is-selected' : ''}`}
                        onClick={() => {
                          setRegion(r.code);
                          setRegionOpen(false);
                        }}
                      >
                        <RegionFlagIcon code={r.code} />
                        <span>{r.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Mini-Cart (#-ou_minicart-397-39) */}
              <div className="sa-minicart-host" ref={miniCartRef}>
                <button
                  type="button"
                  className="sa-cart-btn"
                  aria-label="View your shopping cart"
                  aria-expanded={miniCartOpen}
                  onClick={() => {
                    setMiniCartOpen((o) => !o);
                    setRegionOpen(false);
                  }}
                >
                  <LinearCartSvg className="sa-cart-svg" />
                  <span className="sa-cart-badge">{cartCount}</span>
                </button>

                {miniCartOpen && (
                  <div className="sa-minicart-popover" role="dialog" aria-label="Shopping cart">
                    {cart.length === 0 ? (
                      <div className="sa-minicart-empty">
                        <p>No products in the cart.</p>
                        <Link
                          to="/new-cart/"
                          className="sa-minicart-btn"
                          onClick={() => setMiniCartOpen(false)}
                        >
                          View Cart
                        </Link>
                      </div>
                    ) : (
                      <>
                        <ul className="sa-minicart-list">
                          {cart.map((item) => {
                            const lineUnit =
                              item.unitPrice + (item.extendedWarranty ? item.warrantyPrice : 0);
                            return (
                              <li key={item.key} className="sa-minicart-item">
                                <Link
                                  to={`/product/${item.slug}/`}
                                  className="sa-minicart-thumb"
                                  onClick={() => setMiniCartOpen(false)}
                                >
                                  <img
                                    src={item.image || '/media/us/2023/10/SA9000-Sale-photo.png'}
                                    alt={item.name}
                                  />
                                </Link>
                                <div className="sa-minicart-info">
                                  <Link
                                    to={`/product/${item.slug}/`}
                                    className="sa-minicart-title"
                                    onClick={() => setMiniCartOpen(false)}
                                  >
                                    {item.name}
                                  </Link>
                                  <div className="sa-minicart-qty">
                                    {item.quantity} × {formatPrice(lineUnit)}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  className="sa-minicart-remove"
                                  aria-label={`Remove ${item.name}`}
                                  onClick={() => removeFromCart(item.key)}
                                >
                                  <X size={14} />
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                        <div className="sa-minicart-subtotal">
                          <span>Subtotal:</span>
                          <strong>{formatPrice(subtotal)}</strong>
                        </div>
                        <div className="sa-minicart-actions">
                          <Link
                            to="/new-cart/"
                            className="sa-minicart-btn"
                            onClick={() => setMiniCartOpen(false)}
                          >
                            View Cart
                          </Link>
                          <Link
                            to="/checkout/"
                            className="sa-minicart-btn"
                            onClick={() => setMiniCartOpen(false)}
                          >
                            Checkout
                          </Link>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Auth Actions (#link_text-11-39 & #link_text-12-39) */}
              {user ? (
                <Link to="/my-account/" id="link_text-11-39" className="sa-signup-btn sa-user-chip">
                  <User size={15} />
                  <span>{user.firstName}</span>
                </Link>
              ) : (
                <>
                  <button
                    type="button"
                    id="link_text-11-39"
                    className="sa-signup-btn"
                    onClick={() => setAuthModal('register')}
                  >
                    Sign Up
                  </button>
                  <button
                    type="button"
                    id="link_text-12-39"
                    className="sa-login-btn"
                    onClick={() => setAuthModal('login')}
                  >
                    Log In
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Off-Canvas Slide-Out Drawer (#-off-canvas-87-39 + #-slide-menu-90-39) */}
      {mobileOpen && (
        <div className="sa-mobile-backdrop" onClick={() => setMobileOpen(false)}>
          <button
            type="button"
            className="sa-mobile-backdrop-x"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
          >
            <X size={26} strokeWidth={1.8} />
          </button>

          <div
            id="-off-canvas-87-39-inner"
            className="sa-mobile-drawer"
            role="dialog"
            aria-label="Mobile navigation"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sa-mobile-drawer-logo">
              <Link to="/" onClick={() => setMobileOpen(false)}>
                <img
                  src="/media/us/2023/10/Blue-on-white-ScanAvenger-Logo-1-1-2.png"
                  alt="ScanAvenger"
                />
              </Link>
            </div>

            <nav id="-slide-menu-90-39" className="sa-mobile-slide-nav" aria-label="Mobile menu">
              {/* 1. Barcode Scanners */}
              <div className="sa-mobile-nav-group">
                <button
                  type="button"
                  className={`sa-mobile-nav-row ${mobileExpanded.scanners ? 'is-open' : ''}`}
                  aria-expanded={!!mobileExpanded.scanners}
                  onClick={() => toggleMobileGroup('scanners')}
                >
                  <span>Barcode Scanners</span>
                  <MobileChevronSvg rotated={!!mobileExpanded.scanners} />
                </button>
                {mobileExpanded.scanners && (
                  <div className="sa-mobile-sublist">
                    {BARCODE_SCANNERS_MENU.map((item) => (
                      <Link key={item.label} to={item.to} className="sa-mobile-sublink">
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* 2. Shop by Industry */}
              <div className="sa-mobile-nav-group">
                <button
                  type="button"
                  className={`sa-mobile-nav-row ${mobileExpanded.industry ? 'is-open' : ''}`}
                  aria-expanded={!!mobileExpanded.industry}
                  onClick={() => toggleMobileGroup('industry')}
                >
                  <span>Shop by Industry</span>
                  <MobileChevronSvg rotated={!!mobileExpanded.industry} />
                </button>
                {mobileExpanded.industry && (
                  <div className="sa-mobile-sublist">
                    {SHOP_BY_INDUSTRY_MENU.map((grp) => {
                      const k = `ind_${grp.label}`;
                      return (
                        <div key={grp.label} className="sa-mobile-subgroup">
                          <button
                            type="button"
                            className={`sa-mobile-subtrigger ${mobileExpanded[k] ? 'is-open' : ''}`}
                            aria-expanded={!!mobileExpanded[k]}
                            onClick={() => toggleMobileGroup(k)}
                          >
                            <span>{grp.label}</span>
                            <MobileChevronSvg rotated={!!mobileExpanded[k]} />
                          </button>
                          {mobileExpanded[k] && (
                            <div className="sa-mobile-leaf-list">
                              {grp.items.map((sub) => (
                                <Link key={sub.to} to={sub.to} className="sa-mobile-leaflink">
                                  {sub.label}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 3. Help Center */}
              <div className="sa-mobile-nav-group">
                <button
                  type="button"
                  className={`sa-mobile-nav-row ${mobileExpanded.help ? 'is-open' : ''}`}
                  aria-expanded={!!mobileExpanded.help}
                  onClick={() => toggleMobileGroup('help')}
                >
                  <span>Help Center</span>
                  <MobileChevronSvg rotated={!!mobileExpanded.help} />
                </button>
                {mobileExpanded.help && (
                  <div className="sa-mobile-sublist">
                    <Link to="/help/" className="sa-mobile-sublink sa-mobile-help-home">
                      Help Center Home
                    </Link>
                    {HELP_CENTER_MENU.map((grp) => {
                      const k = `help_${grp.label}`;
                      return (
                        <div key={grp.label} className="sa-mobile-subgroup">
                          <button
                            type="button"
                            className={`sa-mobile-subtrigger ${mobileExpanded[k] ? 'is-open' : ''}`}
                            aria-expanded={!!mobileExpanded[k]}
                            onClick={() => toggleMobileGroup(k)}
                          >
                            <span>{grp.label}</span>
                            <MobileChevronSvg rotated={!!mobileExpanded[k]} />
                          </button>
                          {mobileExpanded[k] && (
                            <div className="sa-mobile-leaf-list">
                              {grp.items.map((sub) => (
                                <Link key={sub.to} to={sub.to} className="sa-mobile-leaflink">
                                  {sub.label}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 4. Side-by-Side Comparison */}
              <div className="sa-mobile-nav-group">
                <Link to="/side-by-side-comparison/" className="sa-mobile-nav-row">
                  <span>Side-by-Side Comparison</span>
                </Link>
              </div>
            </nav>

            {/* Bottom Mobile Auth Buttons (#div_block-94-39) */}
            <div id="div_block-94-39" className="sa-mobile-auth">
              {user ? (
                <Link to="/my-account/" className="sa-mobile-auth-btn">
                  MY ACCOUNT ({user.firstName})
                </Link>
              ) : (
                <>
                  <button
                    type="button"
                    id="link_text-97-39"
                    className="sa-mobile-auth-btn"
                    onClick={() => {
                      setMobileOpen(false);
                      setAuthModal('register');
                    }}
                  >
                    REGISTER
                  </button>
                  <button
                    type="button"
                    id="link_text-98-39"
                    className="sa-mobile-auth-btn"
                    onClick={() => {
                      setMobileOpen(false);
                      setAuthModal('login');
                    }}
                  >
                    LOG IN
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
