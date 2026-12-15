import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import JsBarcode from 'jsbarcode';
import QRCode from 'qrcode';
import helpData from '../data/helpCenter.json';

interface HelpArticleEntry {
  slug: string;
  path: string;
  title: string;
  metaTitle?: string;
  category: string;
  excerpt: string;
  html: string;
}

const DEFAULT_TITLE = 'Wireless Barcode Scanners | Bluetooth Barcode & QR Scanners';

function getNowDateCode(): string {
  const date = new Date();
  const timezoneOffset = Math.ceil(date.getTimezoneOffset() / 60);
  const year = String(date.getFullYear());
  const mon = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  const tzHex = (12 - timezoneOffset).toString(16).toUpperCase().padStart(2, '0');
  return `%%SpecCode88${year}${mon}${day}${hours}${minutes}${seconds}${tzHex}`;
}

function formatReadableNow(d: Date): string {
  const off = -d.getTimezoneOffset();
  const sign = off >= 0 ? '+' : '-';
  const a = Math.abs(off);
  const zone =
    'UTC' + sign + Math.floor(a / 60) + (a % 60 ? ':' + String(a % 60).padStart(2, '0') : '');
  const when =
    d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) +
    ', ' +
    d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  return `${when} (${zone})`;
}

export const HelpArticlePage: React.FC<{ path: string }> = ({ path }) => {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const articles = helpData.articles as HelpArticleEntry[];
  const article = articles.find((a) => a.path === path) || articles[0];

  // 1. Sync exact live document <title>
  useEffect(() => {
    document.title = article.metaTitle || article.title || DEFAULT_TITLE;
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [article.metaTitle, article.title]);

  // 2. Replicate exact live ScanAvenger TOC + section H2 numbering + anchor script + live Timecode widget
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const fixedHeader = document.querySelector('.sa-fixed-top');
    const hh = fixedHeader ? Math.round(fixedHeader.getBoundingClientRect().height) : 120;
    root.querySelectorAll<HTMLElement>('.sa-page').forEach((page) => {
      page.style.setProperty('--sa-header-h', `${hh}px`);
      page.style.setProperty('--sa-top-offset', '64px');
    });

    // Build "In this article" TOC + .sa-numbered H2 badges + .sa-anchor spans (exact live logic)
    root.querySelectorAll<HTMLElement>('.sa-toc').forEach((toc) => {
      const page = toc.closest('.sa-page') || root;
      page.querySelectorAll('.sa-anchor').forEach((el) => el.remove());

      const heads = Array.from(page.querySelectorAll<HTMLElement>('h2')).filter(
        (h) =>
          !h.closest('.sa-help') &&
          !h.closest('.sa-toc') &&
          !h.closest('.sa-related') &&
          Boolean(toc.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING)
      );

      if (heads.length < 2) return;

      const used: Record<string, number> = {};
      const titleEl = document.createElement('p');
      titleEl.className = 'sa-toc-title';
      titleEl.textContent = 'In this article';

      const listEl = document.createElement('ol');

      heads.forEach((h, i) => {
        const text = (h.textContent || '').trim();
        h.setAttribute('data-sa-num', String(i + 1));
        h.classList.add('sa-numbered');

        let slug =
          text
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '') || 'section';
        used[slug] = (used[slug] || 0) + 1;
        if (used[slug] > 1) slug += `-${used[slug]}`;

        const anchor = document.createElement('span');
        anchor.id = slug;
        anchor.className = 'sa-anchor';
        h.parentNode?.insertBefore(anchor, h);

        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = `#${slug}`;
        a.textContent = text;
        li.appendChild(a);
        listEl.appendChild(li);
      });

      listEl.style.setProperty('--sa-toc-rows', String(Math.ceil(heads.length / 2)));
      toc.innerHTML = '';
      toc.appendChild(titleEl);
      toc.appendChild(listEl);
    });

    // Live Date & Time Barcode + QR Code generator (exact /time-setting-page/ logic)
    const barcodeSvg = root.querySelector<SVGSVGElement>('#barcode');
    const qrcodeEl = root.querySelector<HTMLElement>('#qrcode');
    const rawEl = root.querySelector<HTMLElement>('#t');
    const nowEl = root.querySelector<HTMLElement>('#sa-time-now');

    let timerId: number | null = null;
    let cancelled = false;

    if (barcodeSvg && qrcodeEl) {
      let qrImg = qrcodeEl.querySelector<HTMLImageElement>('img');
      if (!qrImg) {
        qrcodeEl.innerHTML = '';
        qrImg = document.createElement('img');
        qrImg.alt = 'Live date and time QR code';
        qrImg.width = 160;
        qrImg.height = 160;
        qrImg.style.display = 'block';
        qrcodeEl.appendChild(qrImg);
      }

      const barcodeOpts = {
        font: '黑体, Arial, sans-serif',
        fontSize: 18,
        width: 1.4,
        height: 100,
        background: '#FFFFFF',
        lineColor: '#000000',
        displayValue: false,
      };

      const renderTick = () => {
        if (cancelled) return;
        const code = getNowDateCode();
        if (rawEl) rawEl.textContent = code;
        if (nowEl) nowEl.textContent = formatReadableNow(new Date());

        try {
          JsBarcode(barcodeSvg, code, barcodeOpts);
        } catch (err) {
          console.error('JsBarcode error:', err);
        }

        QRCode.toDataURL(code, {
          width: 160,
          margin: 0,
          errorCorrectionLevel: 'M',
          color: { dark: '#000000', light: '#FFFFFF' },
        })
          .then((dataUrl) => {
            if (!cancelled && qrImg) {
              qrImg.src = dataUrl;
              qrImg.title = code;
            }
          })
          .catch((err) => console.error('QRCode error:', err));
      };

      renderTick();
      timerId = window.setInterval(renderTick, 1000);
    }

    return () => {
      cancelled = true;
      if (timerId !== null) window.clearInterval(timerId);
    };
  }, [article.path, article.html]);

  // 3. Intercept clicks on internal links for instant SPA routing & smooth hash scrolling
  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const anchor = (e.target as HTMLElement).closest('a');
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    if (!href) return;

    if (href.startsWith('#')) {
      e.preventDefault();
      const target = document.getElementById(href.slice(1));
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    if (
      href.startsWith('/') &&
      !href.toLowerCase().endsWith('.pdf') &&
      !href.includes('/wp-content/')
    ) {
      e.preventDefault();
      navigate(href);
    }
  };

  return (
    <div
      ref={containerRef}
      onClick={handleClick}
      dangerouslySetInnerHTML={{ __html: article.html }}
    />
  );
};
