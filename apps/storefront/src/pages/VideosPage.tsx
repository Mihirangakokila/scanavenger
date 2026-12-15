import React, { useEffect, useState } from 'react';
import videosData from '../data/videos.json';

const DEFAULT_TITLE = 'Wireless Barcode Scanners | Bluetooth Barcode & QR Scanners';

export const VideosPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    document.title = 'How to videos - ScanAvenger';
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, []);

  const words = msg.trim() ? msg.trim().split(/\s+/).length : 0;

  return (
    <>
      <section className="sa-videos-section">
        <div className="sa-container">
          <div className="sa-videos-grid">
            {/* Child 1: Featured intro card spanning 2 cols x 2 rows (matches #div_block-43-151) */}
            <div className="sa-video-featured">
              <img
                src="/media/us/2023/09/Rectangle-33-1.png"
                alt="ScanAvenger Wireless Barcode Scanner"
                className="sa-video-featured-img"
              />
              <h1 className="sa-video-featured-title">How To Videos</h1>
              <p className="sa-video-featured-text">
                All our scanners are built with the purpose of making life easier. That is why we
                work extra hard to make sure they are easy to use and a simple plug and play device.
                That being said, what may be easy for some might not be as easy and straight forward
                for others. So, we came up with a range of quick videos showing things as easy as
                how to connect the scanners, and as complicated as custom configurations so you get
                the most out of them.
              </p>
            </div>

            {/* All 15 Video Cards directly in the 6-track grid (#_dynamic_list-3-151 { display: contents }) */}
            {videosData.map((v, i) => (
              <div key={v.videoId + i} className="sa-video-tile">
                <div className="sa-video-player-box">
                  <iframe
                    src={`https://www.youtube.com/embed/${v.videoId}`}
                    title={v.title}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <h2 className="sa-video-tile-title">{v.title}</h2>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Contact Us Section (matches #section-94-151) */}
      <section className="sa-videos-contact-section">
        <div className="sa-container">
          <div className="sa-videos-contact-wrapper">
            <h2 className="sa-videos-contact-heading">Contact Us</h2>
            {sent ? (
              <div
                style={{
                  background: '#ecfdf3',
                  color: '#166534',
                  padding: 18,
                  borderRadius: 12,
                  fontWeight: 700,
                }}
              >
                Thank you! Your message has been received. Our support team will reply shortly.
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSent(true);
                }}
              >
                <div className="sa-form-grid-2">
                  <div className="sa-field">
                    <label htmlFor="vid-name">Name *</label>
                    <input
                      id="vid-name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div className="sa-field">
                    <label htmlFor="vid-email">Email *</label>
                    <input
                      id="vid-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
                <div className="sa-field">
                  <label htmlFor="vid-msg">Message *</label>
                  <textarea
                    id="vid-msg"
                    rows={5}
                    required
                    value={msg}
                    onChange={(e) => setMsg(e.target.value)}
                  />
                  <div style={{ fontSize: 12.5, color: '#86859b', marginTop: 4 }}>
                    {msg.length} characters / {words} words
                  </div>
                </div>
                <button type="submit" className="sa-btn sa-btn-primary">
                  Send
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
};
