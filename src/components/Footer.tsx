import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, X } from 'lucide-react';
import {
  FOOTER_ABOUT_LINKS,
  FOOTER_SUPPORT_LINKS,
  FOOTER_USEFUL_LINKS,
} from '../data/navigation';
import popularSearches from '../data/popularSearches.json';
import { useStore } from '../context/StoreContext';

interface ChatMsg {
  from: 'bot' | 'user';
  text: string;
}

/* Exact SVG symbols from live #section-18-39 & #-back-to-top-392-39 */
const FacebookIcon: React.FC = () => (
  <svg viewBox="0 0 16 28" fill="currentColor" aria-hidden="true">
    <path d="M14.984 0.187v4.125h-2.453c-1.922 0-2.281 0.922-2.281 2.25v2.953h4.578l-0.609 4.625h-3.969v11.859h-4.781v-11.859h-3.984v-4.625h3.984v-3.406c0-3.953 2.422-6.109 5.953-6.109 1.687 0 3.141 0.125 3.563 0.187z" />
  </svg>
);

const TwitterIcon: React.FC = () => (
  <svg viewBox="0 0 26 28" fill="currentColor" aria-hidden="true">
    <path d="M25.312 6.375c-0.688 1-1.547 1.891-2.531 2.609 0.016 0.219 0.016 0.438 0.016 0.656 0 6.672-5.078 14.359-14.359 14.359-2.859 0-5.516-0.828-7.75-2.266 0.406 0.047 0.797 0.063 1.219 0.063 2.359 0 4.531-0.797 6.266-2.156-2.219-0.047-4.078-1.5-4.719-3.5 0.313 0.047 0.625 0.078 0.953 0.078 0.453 0 0.906-0.063 1.328-0.172-2.312-0.469-4.047-2.5-4.047-4.953v-0.063c0.672 0.375 1.453 0.609 2.281 0.641-1.359-0.906-2.25-2.453-2.25-4.203 0-0.938 0.25-1.797 0.688-2.547 2.484 3.062 6.219 5.063 10.406 5.281-0.078-0.375-0.125-0.766-0.125-1.156 0-2.781 2.25-5.047 5.047-5.047 1.453 0 2.766 0.609 3.687 1.594 1.141-0.219 2.234-0.641 3.203-1.219-0.375 1.172-1.172 2.156-2.219 2.781 1.016-0.109 2-0.391 2.906-0.781z" />
  </svg>
);

const InstagramIcon: React.FC = () => (
  <svg viewBox="0 0 24 28" fill="currentColor" aria-hidden="true">
    <path d="M16 14c0-2.203-1.797-4-4-4s-4 1.797-4 4 1.797 4 4 4 4-1.797 4-4zM18.156 14c0 3.406-2.75 6.156-6.156 6.156s-6.156-2.75-6.156-6.156 2.75-6.156 6.156-6.156 6.156 2.75 6.156 6.156zM19.844 7.594c0 0.797-0.641 1.437-1.437 1.437s-1.437-0.641-1.437-1.437 0.641-1.437 1.437-1.437 1.437 0.641 1.437 1.437zM12 4.156c-1.75 0-5.5-0.141-7.078 0.484-0.547 0.219-0.953 0.484-1.375 0.906s-0.688 0.828-0.906 1.375c-0.625 1.578-0.484 5.328-0.484 7.078s-0.141 5.5 0.484 7.078c0.219 0.547 0.484 0.953 0.906 1.375s0.828 0.688 1.375 0.906c1.578 0.625 5.328 0.484 7.078 0.484s5.5 0.141 7.078-0.484c0.547-0.219 0.953-0.484 1.375-0.906s0.688-0.828 0.906-1.375c0.625-1.578 0.484-5.328 0.484-7.078s0.141-5.5-0.484-7.078c-0.219-0.547-0.484-0.953-0.906-1.375s-0.828-0.688-1.375-0.906c-1.578-0.625-5.328-0.484-7.078-0.484zM24 14c0 1.656 0.016 3.297-0.078 4.953-0.094 1.922-0.531 3.625-1.937 5.031s-3.109 1.844-5.031 1.937c-1.656 0.094-3.297 0.078-4.953 0.078s-3.297 0.016-4.953-0.078c-1.922-0.094-3.625-0.531-5.031-1.937s-1.844-3.109-1.937-5.031c-0.094-1.656-0.078-3.297-0.078-4.953s-0.016-3.297 0.078-4.953c0.094-1.922 0.531-3.625 1.937-5.031s3.109-1.844 5.031-1.937c1.656-0.094 3.297-0.078 4.953-0.078s3.297-0.016 4.953 0.078c1.922 0.094 3.625 0.531 5.031 1.937s1.844 3.109 1.937 5.031c0.094 1.656 0.078 3.297 0.078 4.953z" />
  </svg>
);

const ChevronUpIcon: React.FC = () => (
  <svg viewBox="0 0 28 28" fill="currentColor" aria-hidden="true">
    <path d="M26.297 20.797l-2.594 2.578c-0.391 0.391-1.016 0.391-1.406 0l-8.297-8.297-8.297 8.297c-0.391 0.391-1.016 0.391-1.406 0l-2.594-2.578c-0.391-0.391-0.391-1.031 0-1.422l11.594-11.578c0.391-0.391 1.016-0.391 1.406 0l11.594 11.578c0.391 0.391 0.391 1.031 0 1.422z" />
  </svg>
);

export const Footer: React.FC = () => {
  const [showPopular, setShowPopular] = useState(false);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const { formatPrice } = useStore();
  const [showTop, setShowTop] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [showGreeting, setShowGreeting] = useState(true);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      from: 'bot',
      text: 'Hi! Welcome to ScanAvenger Support (avg. response 0.3h). How can we help you today?',
    },
  ]);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!chatOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setChatOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [chatOpen]);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    await fetch('/api/newsletter/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), source: 'footer' }),
    }).catch(() => {});
    setSubscribed(true);
    setEmail('');
  };

  const sendChat = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const lower = clean.toLowerCase();
    let reply =
      'Thanks for reaching out! Our support specialists are available 24/7 at helpdesk@scanavenger.com or +1 (424) 444-6929.';
    if (lower.includes('bluetooth') || lower.includes('pair')) {
      reply =
        'To pair via Bluetooth, scan the Bluetooth pairing barcode on your quick-start card until the blue LED flashes, then select "ScanAvenger" in your device settings. Full guide: /help/connect-scanner-bluetooth/';
    } else if (lower.includes('warranty')) {
      reply =
        'Every scanner includes a 1-year warranty and 90-day money-back guarantee. Email your order number to helpdesk@scanavenger.com to extend it by 6 extra months free!';
    } else if (lower.includes('bulk') || lower.includes('discount') || lower.includes('wholesale')) {
      reply =
        'Automatic bulk discounts of 5%–10% apply right in your cart starting at 2+ units! For 100+ units, email contact@scanavenger.com.';
    } else if (lower.includes('ship') || lower.includes('track')) {
      reply =
        `Standard shipping is FREE (1–6 business days). Express shipping is ${formatPrice(10.99)} (1–3 days). Orders ship within 24–48 hours with USPS/UPS/FedEx/DHL tracking.`;
    }
    setMessages((prev) => [...prev, { from: 'user', text: clean }, { from: 'bot', text: reply }]);
    setChatInput('');
  };

  return (
    <>
      <footer id="section-18-39" className="sa-footer-wrap">
        <div className="sa-footer-inner">
          <div id="div_block-20-39" className="sa-footer-wrapper">
            {/* LEFT BRAND COLUMN (#div_block-21-39) */}
            <div id="div_block-21-39" className="sa-footer-brand">
              <Link to="/" id="link-406-39" className="sa-footer-logo-link">
                <img
                  id="image-24-39"
                  src="/media/us/2023/10/Blue-on-white-ScanAvenger-Logo-1-1-2.png"
                  alt="ScanAvenger"
                />
              </Link>
              <div id="div_block-26-39" className="sa-footer-brand-copy">
                <div id="text_block-25-39" className="sa-footer-tagline">
                  Anytime. Anywhere.
                </div>
                <div id="text_block-27-39" className="sa-footer-subtag">
                  WIRELESS BARCODE SCANNERS
                </div>
                <div id="div_block-504-2877" className="sa-footer-cmrt-wrap">
                  <a
                    id="link_text-506-2877"
                    href="https://scanavenger.com/wp-content/uploads/manuals/Responsible_Minerals_Sourcing_Policy.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sa-footer-cmrt"
                  >
                    Ethically sourced components – CMRT-compliant
                    <br />
                    supply chain
                  </a>
                </div>
              </div>
            </div>

            {/* CENTER + RIGHT COLUMNS (#div_block-22-39) */}
            <div id="div_block-22-39" className="sa-footer-center">
              {/* ABOUT US (#div_block-28-39) */}
              <div id="div_block-28-39" className="sa-footer-col">
                <h3 id="headline-29-39" className="sa-footer-heading">
                  ABOUT US
                </h3>
                <ul className="sa-footer-links">
                  {FOOTER_ABOUT_LINKS.map((l) => (
                    <li key={l.to}>
                      <Link to={l.to}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* USEFUL (#div_block-31-39) */}
              <div id="div_block-31-39" className="sa-footer-col">
                <h3 id="headline-32-39" className="sa-footer-heading">
                  USEFUL
                </h3>
                <ul className="sa-footer-links">
                  {FOOTER_USEFUL_LINKS.map((l) => (
                    <li key={l.to}>
                      <Link to={l.to}>{l.label}</Link>
                    </li>
                  ))}
                  <li>
                    <button
                      id="show-links"
                      type="button"
                      onClick={() => setShowPopular((v) => !v)}
                      aria-expanded={showPopular}
                    >
                      {showPopular ? 'Hide Popular Searches' : 'Popular Searches'}
                    </button>
                  </li>
                </ul>
              </div>

              {/* SUPPORT (#div_block-34-39) */}
              <div id="div_block-34-39" className="sa-footer-col">
                <h3 id="headline-35-39" className="sa-footer-heading">
                  Support
                </h3>
                <ul className="sa-footer-links">
                  {FOOTER_SUPPORT_LINKS.map((l) => (
                    <li key={l.to}>
                      <Link to={l.to}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* SUBSCRIBE (#div_block-461-2877) */}
              <div id="div_block-461-2877" className="sa-footer-col sa-footer-subscribe">
                <h3 id="headline-462-2877" className="sa-footer-heading">
                  Subscribe
                </h3>
                <form className="sa-newsletter-form" onSubmit={handleSubscribe}>
                  <input
                    type="email"
                    required
                    className="sa-newsletter-input"
                    placeholder="Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-label="Email Address"
                  />
                  <button type="submit" className="sa-newsletter-btn" aria-label="Subscribe">
                    <img src="/media/us/2024/04/Vector.svg" alt="" width={24} height={24} />
                  </button>
                </form>
                {subscribed && (
                  <p className="sa-newsletter-ok">
                    Thank you for subscribing to ScanAvenger updates!
                  </p>
                )}
                <div id="div_block-464-2877" className="sa-footer-socials">
                  <a
                    id="fancy_icon-465-2877"
                    href="https://www.facebook.com/ScanAvenger/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sa-social-circle"
                    aria-label="Facebook"
                  >
                    <FacebookIcon />
                  </a>
                  <a
                    id="fancy_icon-466-2877"
                    href="https://twitter.com/scanavenger"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sa-social-circle"
                    aria-label="Twitter"
                  >
                    <TwitterIcon />
                  </a>
                  <a
                    id="fancy_icon-467-2877"
                    href="https://www.instagram.com/scanavenger/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sa-social-circle"
                    aria-label="Instagram"
                  >
                    <InstagramIcon />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Popular Searches expandable SEO drawer */}
          {showPopular && (
            <div id="popular-searches" className="sa-popular-searches">
              {popularSearches.map((col, idx) => (
                <ul key={idx}>
                  {col.map((item) => (
                    <li key={item.label}>
                      <Link to={item.to}>{item.label}</Link>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          )}

          {/* Bottom Copyright Bar (#div_block-468-2877) */}
          <div id="div_block-468-2877" className="sa-footer-bottom">
            <div id="_rich_text-503-2877" className="sa-footer-copyright">
              Copyright 2024 © scanavenger.com. All rights reserved. Designed &amp; Developed by{' '}
              <a href="https://wedoalltech.com" target="_blank" rel="noopener noreferrer">
                Wedoalltech.com
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Back to Top (#-back-to-top-392-39) */}
      {showTop && (
        <button
          id="-back-to-top-392-39"
          type="button"
          className="sa-back-to-top-wrap"
          aria-label="Back to Top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <span className="sa-back-to-top-circle">
            <ChevronUpIcon />
          </span>
          <span className="sa-back-to-top-label">Back to Top</span>
        </button>
      )}

      {/* Floating Tawk.to-style Chat Greeting Card */}
      {!chatOpen && showGreeting && (
        <div
          className="sa-chat-greeting"
          role="button"
          tabIndex={0}
          onClick={() => {
            setShowGreeting(false);
            setChatOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              setShowGreeting(false);
              setChatOpen(true);
            }
          }}
        >
          <button
            type="button"
            className="sa-chat-greeting-close"
            aria-label="Dismiss greeting"
            onClick={(e) => {
              e.stopPropagation();
              setShowGreeting(false);
            }}
          >
            <X size={14} />
          </button>
          <p>
            Explore ScanAvenger&apos;s barcode scanners! Questions? Send us a message, and
            we&apos;ll reply immediately.
          </p>
        </div>
      )}

      {/* Floating Tawk.to-style Chat Launcher */}
      {chatOpen && (
        <div className="sa-chat-box" role="dialog" aria-label="Chat with ScanAvenger">
          <div className="sa-chat-head">
            <div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>ScanAvenger Support</div>
              <div style={{ fontSize: 12, opacity: 0.85 }}>Avg. response time: 0.3h</div>
            </div>
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
              aria-label="Close chat"
            >
              <X size={18} />
            </button>
          </div>
          <div className="sa-chat-messages">
            {messages.map((m, i) => (
              <div key={i} className={`sa-chat-msg ${m.from}`}>
                {m.text}
              </div>
            ))}
          </div>
          <div className="sa-chat-quick">
            <button type="button" onClick={() => sendChat('Bluetooth pairing help')}>
              Bluetooth pairing
            </button>
            <button type="button" onClick={() => sendChat('Bulk order discounts')}>
              Bulk discounts
            </button>
            <button type="button" onClick={() => sendChat('Shipping & tracking')}>
              Shipping
            </button>
            <button type="button" onClick={() => sendChat('Warranty extension')}>
              Warranty
            </button>
          </div>
          <form
            className="sa-chat-input-row"
            onSubmit={(e) => {
              e.preventDefault();
              sendChat(chatInput);
            }}
          >
            <input
              type="text"
              placeholder="Write a message..."
              aria-label="Write a message"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
            />
            <button type="submit">Send</button>
          </form>
        </div>
      )}

      <button
        type="button"
        className="sa-chat-pill"
        onClick={() => setChatOpen((o) => !o)}
        aria-label="Chat with ScanAvenger"
      >
        <MessageCircle size={19} />
        <span>Chat with ScanAvenger</span>
        {!chatOpen && <span className="sa-chat-badge">1</span>}
      </button>
    </>
  );
};
