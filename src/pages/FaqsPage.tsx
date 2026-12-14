import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Minus, Plus } from 'lucide-react';
import faqsData from '../data/faqs.json';
import { applyRouteSeo } from '../utils/seo';

const DEFAULT_TITLE = 'Wireless Barcode Scanners | Bluetooth Barcode & QR Scanners';

export const FaqsPage: React.FC = () => {
  // Matches live data-init="closed" on all 10 items, independently toggleable (data-disablesibling="false")
  const [openMap, setOpenMap] = useState<Record<number, boolean>>({});

  useEffect(() => {
    document.title = 'FAQ - ScanAvenger';
    applyRouteSeo({
      title: 'FAQ - ScanAvenger',
      pathname: '/faqs/',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqsData.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answerHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
          },
        })),
      },
    });
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, []);

  const toggle = (idx: number) => {
    setOpenMap((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <section className="sa-faqs-section">
      <div className="sa-container">
        <div className="sa-faq-holder">
          {/* Left 30% Column: Vertical photo banner (#div_block-7-85) */}
          <div className="sa-faq-side-banner">
            <div className="sa-faq-side-content">
              <h1 className="sa-faq-side-heading">FAQs</h1>
              <p className="sa-faq-side-text">
                For technical support on how to configure and use the scanners please contact us by
                clicking on the below button
              </p>
              <Link to="/contact/" className="sa-um-banner-btn">
                <span>Contact us</span>
                <Mail size={18} strokeWidth={2} />
              </Link>
            </div>
          </div>

          {/* Right 70% Column: 10 OxyExtras Pro Accordion Cards (#div_block-6-85) */}
          <div className="sa-faq-list">
            {faqsData.map((faq, idx) => {
              const isOpen = Boolean(openMap[idx]);
              return (
                <div key={idx} className={`sa-faq-card ${isOpen ? 'is-open' : ''}`}>
                  <button
                    type="button"
                    className="sa-faq-card-header"
                    onClick={() => toggle(idx)}
                    aria-expanded={isOpen}
                  >
                    <span className="sa-faq-card-num">{idx + 1}</span>
                    <span className="sa-faq-card-title">{faq.question}</span>
                    <span className="sa-faq-card-icon" aria-hidden="true">
                      {isOpen ? <Minus size={18} strokeWidth={2.4} /> : <Plus size={18} strokeWidth={2.4} />}
                    </span>
                  </button>
                  {isOpen && (
                    <div
                      className="sa-faq-card-body"
                      dangerouslySetInnerHTML={{ __html: faq.answerHtml }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
