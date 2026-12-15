import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Download, PhoneCall } from 'lucide-react';
import manualsData from '../data/manuals.json';

const DEFAULT_TITLE = 'Wireless Barcode Scanners | Bluetooth Barcode & QR Scanners';

export const UserManualsPage: React.FC = () => {
  useEffect(() => {
    document.title = 'User Manuals - ScanAvenger';
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, []);

  return (
    <section className="sa-um-section">
      <div className="sa-container">
        <div className="sa-um-grid">
          {/* Child 1: Left vertical hero photo card spanning 3 rows (matches #div_block-5-68) */}
          <div className="sa-um-banner">
            <div className="sa-um-banner-content">
              <h1 className="sa-um-banner-heading">User Manual</h1>
              <p className="sa-um-banner-text">
                If you are looking for a document you can’t find in this section please contact us.
              </p>
              <Link to="/contact/" className="sa-um-banner-btn">
                <span>Contact us</span>
                <PhoneCall size={18} strokeWidth={2} />
              </Link>
            </div>
          </div>

          {/* Children 2..12: All 11 model cards directly in the 3-col CSS grid (#_dynamic_list-205-68 { display: contents }) */}
          {manualsData.map((card, i) => (
            <Link key={i} to={card.to} className="sa-um-card">
              <div className="sa-um-card-img-wrap">
                {card.image && <img src={card.image} alt={card.title} loading="lazy" />}
              </div>
              <div className="sa-um-card-body">
                <h2 className="sa-um-card-heading">{card.title}</h2>
                <p className="sa-um-card-blurb">{card.blurb}</p>
                <span className="sa-um-card-cta">
                  <span>Download</span>
                  <Download size={15} strokeWidth={2} className="sa-um-card-cta-icon" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
