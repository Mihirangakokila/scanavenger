import React from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';

const OS_ICONS = [
  { src: '/media/us/2024/03/Vector.svg', alt: 'Windows' },
  { src: '/media/us/2024/03/Vector-1.svg', alt: 'iOS' },
  { src: '/media/us/2024/03/Vector-2.svg', alt: 'macOS' },
  { src: '/media/us/2024/03/OS-Logos.svg', alt: 'Android' },
  { src: '/media/us/2024/03/OS-Logos-1.svg', alt: 'Linux' },
];

const DEFAULT_STARS = [
  '/media/us/2024/09/Shape.svg',
  '/media/us/2024/09/Shape.svg',
  '/media/us/2024/09/Shape.svg',
  '/media/us/2024/09/Shape.svg',
  '/media/us/2024/09/Shape-1.svg',
];

const LinearCartIcon: React.FC = () => (
  <svg
    className="sa-shop-atc-icon"
    viewBox="0 0 20 20"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M8 20c-1.103 0-2-0.897-2-2s0.897-2 2-2 2 0.897 2 2-0.897 2-2 2zM8 17c-0.551 0-1 0.449-1 1s0.449 1 1 1 1-0.449 1-1-0.449-1-1-1z" />
    <path d="M15 20c-1.103 0-2-0.897-2-2s0.897-2 2-2 2 0.897 2 2-0.897 2-2 2zM15 17c-0.551 0-1 0.449-1 1s0.449 1 1 1 1-0.449 1-1-0.449-1-1-1z" />
    <path d="M17.539 4.467c-0.251-0.297-0.63-0.467-1.039-0.467h-12.243l-0.099-0.596c-0.131-0.787-0.859-1.404-1.658-1.404h-1c-0.276 0-0.5 0.224-0.5 0.5s0.224 0.5 0.5 0.5h1c0.307 0 0.621 0.266 0.671 0.569l1.671 10.027c0.131 0.787 0.859 1.404 1.658 1.404h10c0.276 0 0.5-0.224 0.5-0.5s-0.224-0.5-0.5-0.5h-10c-0.307 0-0.621-0.266-0.671-0.569l-0.247-1.48 9.965-0.867c0.775-0.067 1.483-0.721 1.611-1.489l0.671-4.027c0.067-0.404-0.038-0.806-0.289-1.102zM16.842 5.404l-0.671 4.027c-0.053 0.316-0.391 0.629-0.711 0.657l-10.043 0.873-0.994-5.962h12.076c0.117 0 0.215 0.040 0.276 0.113s0.085 0.176 0.066 0.291z" />
  </svg>
);

export const ProductCard: React.FC<{ product: Product; variant?: 'home' | 'shop' }> = ({
  product,
  variant = 'home',
}) => {
  const { addToCart, formatPrice } = useStore();

  if (variant === 'shop') {
    const stars = product.starIcons && product.starIcons.length === 5 ? product.starIcons : DEFAULT_STARS;
    const hasSale = product.regularPrice > product.price;

    return (
      <article className="sa-shop-card">
        <Link to={`/product/${product.slug}/`} className="sa-shop-card-img">
          <img
            src={product.images[0] || '/media/us/2023/10/SA9000-Sale-photo.png'}
            alt={product.name}
          />
        </Link>

        <div className="sa-shop-card-body">
          <Link to={`/product/${product.slug}/`} className="sa-shop-card-title-link">
            <h3 className="sa-shop-card-title">{product.name}</h3>
          </Link>

          <div className="sa-shop-price-wrap">
            <p className="sa-shop-price">
              <ins className="sa-shop-price-ins">{formatPrice(product.price)}</ins>
              {hasSale && (
                <>
                  <span className="sa-shop-list-price">List Price :</span>
                  <del className="sa-shop-price-del">{formatPrice(product.regularPrice)}</del>
                </>
              )}
            </p>
          </div>

          <div className="sa-shop-atc-wrap">
            {product.inStock ? (
              <button
                type="button"
                className="sa-shop-atc-btn"
                onClick={() => addToCart(product, 1, false)}
                aria-label={`Add to cart: "${product.name}"`}
              >
                <span>Add to cart</span>
                <LinearCartIcon />
              </button>
            ) : (
              <Link
                to={`/product/${product.slug}/`}
                className="sa-shop-atc-btn"
                aria-label={`Read more about "${product.name}"`}
              >
                <span>Read more</span>
                <LinearCartIcon />
              </Link>
            )}
          </div>

          <Link to={`/product/${product.slug}/`} className="sa-shop-explore">
            Explore the <span className="sa-shop-explore-name">{product.name}</span>
          </Link>

          <Link to={`/product/${product.slug}/#reviews`} className="sa-shop-review-box">
            <div className="sa-shop-review-top">
              <span className="sa-shop-review-score">{product.rating.toFixed(1)}/5</span>
              <span className="sa-shop-review-stars" aria-label={`${product.rating.toFixed(1)} out of 5 stars`}>
                {stars.map((src, idx) => (
                  <img key={idx} src={src} alt="" />
                ))}
              </span>
            </div>
            <div className="sa-shop-review-count">
              {product.reviewCountLabel ? `Out of ${product.reviewCountLabel}` : 'Out of Reviews'}
            </div>
          </Link>

          {product.features.length > 0 && (
            <ul className="sa-shop-features">
              {product.features.map((f, idx) => (
                <li key={idx} className="sa-shop-feature-row">
                  {f.icon ? (
                    <img src={f.icon} alt="" className="sa-shop-feature-icon" />
                  ) : (
                    <Check size={16} color="#0602c1" style={{ flexShrink: 0 }} />
                  )}
                  <span className="sa-shop-feature-text">{f.text}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="sa-shop-compat">
            <div className="sa-shop-compat-label">Compatible with:</div>
            <div className="sa-shop-compat-icons">
              {OS_ICONS.map((os) => (
                <img key={os.alt} src={os.src} alt={os.alt} title={os.alt} />
              ))}
            </div>
          </div>
        </div>
      </article>
    );
  }

  const stars = product.starIcons && product.starIcons.length === 5 ? product.starIcons : DEFAULT_STARS;
  const hasSale = product.regularPrice > product.price;

  return (
    <article className="sa-shop-card sa-home-best-card">
      <Link to={`/product/${product.slug}/`} className="sa-shop-card-img">
        <img
          src={product.images[0] || '/media/us/2023/10/SA9000-Sale-photo.png'}
          alt={product.name}
          loading="lazy"
        />
      </Link>

      <div className="sa-shop-card-body">
        <Link to={`/product/${product.slug}/`} className="sa-shop-card-title-link">
          <h3 className="sa-shop-card-title">{product.name}</h3>
        </Link>

        <div className="sa-shop-price-wrap">
          <p className="sa-home-price-row">
            {hasSale && <del className="sa-home-price-del">{formatPrice(product.regularPrice)}</del>}
            <ins className="sa-home-price-ins">{formatPrice(product.price)}</ins>
          </p>
        </div>

        <div className="sa-shop-atc-wrap">
          {product.inStock ? (
            <button
              type="button"
              className="sa-shop-atc-btn"
              onClick={() => addToCart(product, 1, false)}
              aria-label={`Add to cart: "${product.name}"`}
            >
              <span>Add To Cart</span>
              <LinearCartIcon />
            </button>
          ) : (
            <Link
              to={`/product/${product.slug}/`}
              className="sa-shop-atc-btn"
              aria-label={`Read more about "${product.name}"`}
            >
              <span>Read more</span>
              <LinearCartIcon />
            </Link>
          )}
        </div>

        <Link to={`/product/${product.slug}/`} className="sa-shop-explore">
          Explore the<span className="sa-home-explore-name">{product.name}</span>
        </Link>

        {!product.isAccessory && product.rating > 0 && (
          <Link to={`/product/${product.slug}/#reviews`} className="sa-shop-review-box">
            <div className="sa-shop-review-top">
              <span className="sa-shop-review-score">{product.rating.toFixed(1)}/5</span>
              <span className="sa-shop-review-stars" aria-label={`${product.rating.toFixed(1)} out of 5 stars`}>
                {stars.map((src, idx) => (
                  <img key={idx} src={src} alt="" />
                ))}
              </span>
            </div>
            {product.reviewCountLabel && (
              <div className="sa-shop-review-count">Out of {product.reviewCountLabel}</div>
            )}
          </Link>
        )}

        {product.features.length > 0 && (
          <ul className="sa-shop-features">
            {product.features.slice(0, 6).map((f, idx) => (
              <li key={idx} className="sa-shop-feature-row">
                {f.icon ? (
                  <img src={f.icon} alt="" className="sa-shop-feature-icon" />
                ) : (
                  <Check size={16} color="#0602c1" style={{ flexShrink: 0 }} />
                )}
                <span className="sa-shop-feature-text">{f.text}</span>
              </li>
            ))}
          </ul>
        )}

        {!product.isAccessory && (
          <div className="sa-shop-compat">
            <div className="sa-shop-compat-label">Compatible with:</div>
            <div className="sa-shop-compat-icons">
              {OS_ICONS.map((os) => (
                <img key={os.alt} src={os.src} alt={os.alt} title={os.alt} />
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
};
