import React, { useEffect, useState } from 'react';

function getTimeLeft() {
  // Matches live Oxygen countdown target (2026-12-13 00:00:00 Asia/Tokyo, recurring 14-day window if passed)
  const now = Date.now();
  let target = new Date('2026-12-13T00:00:00+09:00').getTime();
  if (target <= now) {
    const cycleMs = 14 * 24 * 60 * 60 * 1000;
    const elapsed = (now - target) % cycleMs;
    target = now + (cycleMs - elapsed);
  }
  const diff = Math.max(0, target - now);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  const pad = (n: number) => String(n).padStart(2, '0');
  return { d: pad(days), h: pad(hours), m: pad(minutes), s: pad(seconds) };
}

export const AnnouncementBar: React.FC = () => {
  const [time, setTime] = useState(getTimeLeft);

  useEffect(() => {
    const timer = window.setInterval(() => setTime(getTimeLeft()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const renderCells = (prefix: string) => (
    <>
      <div className="sa-marquee-cell" key={`${prefix}-1`}>
        <span className="sa-top-info">Order Today! - Limited Offer</span>
        <span className="sa-top-info">Expires in :</span>
        <div className="sa-countdown" aria-label="Offer countdown">
          <div className="sa-countdown-item">
            <span className="sa-countdown-digits">{time.d}</span>
            <span className="sa-countdown-label">D</span>
          </div>
          <span className="sa-countdown-sep">:</span>
          <div className="sa-countdown-item">
            <span className="sa-countdown-digits">{time.h}</span>
            <span className="sa-countdown-label">H</span>
          </div>
          <span className="sa-countdown-sep">:</span>
          <div className="sa-countdown-item">
            <span className="sa-countdown-digits">{time.m}</span>
            <span className="sa-countdown-label">M</span>
          </div>
          <span className="sa-countdown-sep">:</span>
          <div className="sa-countdown-item">
            <span className="sa-countdown-digits">{time.s}</span>
            <span className="sa-countdown-label">S</span>
          </div>
        </div>
      </div>

      <div className="sa-marquee-cell" key={`${prefix}-2`}>
        <span className="sa-top-info">- Free Standard Shipping and 90-day Money-Back Guarantee</span>
        <span className="sa-top-info">For customer support, please call us at:</span>
        <a href="tel:+1%20(424)%20444-6929" className="sa-marquee-phone">
          <img src="/media/us/2024/11/Vector.png" alt="" width={15} height={14} />
          <span className="sa-top-info">tel:+1 (424) 444-6929</span>
        </a>
      </div>

      <div className="sa-marquee-cell" key={`${prefix}-3`}>
        <span className="sa-top-info">Order Today! - Limited Offer</span>
        <span className="sa-top-info">Expires in :</span>
        <div className="sa-countdown" aria-hidden="true">
          <div className="sa-countdown-item">
            <span className="sa-countdown-digits">{time.d}</span>
            <span className="sa-countdown-label">D</span>
          </div>
          <span className="sa-countdown-sep">:</span>
          <div className="sa-countdown-item">
            <span className="sa-countdown-digits">{time.h}</span>
            <span className="sa-countdown-label">H</span>
          </div>
          <span className="sa-countdown-sep">:</span>
          <div className="sa-countdown-item">
            <span className="sa-countdown-digits">{time.m}</span>
            <span className="sa-countdown-label">M</span>
          </div>
          <span className="sa-countdown-sep">:</span>
          <div className="sa-countdown-item">
            <span className="sa-countdown-digits">{time.s}</span>
            <span className="sa-countdown-label">S</span>
          </div>
        </div>
      </div>

      <div className="sa-marquee-cell" key={`${prefix}-4`}>
        <span className="sa-top-info">- Free Standard Shipping and 90-day Money-Back Guarantee</span>
        <span className="sa-top-info">For customer support, please call us at:</span>
        <a href="tel:+1%20(424)%20444-6929" className="sa-marquee-phone">
          <img src="/media/us/2024/11/Vector.png" alt="" width={15} height={14} />
          <span className="sa-top-info">tel:+1 (424) 444-6929</span>
        </a>
      </div>
    </>
  );

  return (
    <div
      id="div_block-473-2877"
      className="sa-announcement-bar"
      role="region"
      aria-label="Promotions and customer support"
    >
      <div className="sa-marquee-track">
        {renderCells('a')}
        {renderCells('b')}
      </div>
    </div>
  );
};
