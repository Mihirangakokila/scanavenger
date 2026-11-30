import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import productsData from '../data/products.json';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';

export const WishlistPage: React.FC = () => {
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const allProducts = productsData as Product[];
  const items = allProducts.filter((p) => wishlist.includes(p.id));

  return (
    <section className="sa-lavender-page">
      <div className="sa-container" style={{ maxWidth: 1080 }}>
        <div className="sa-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span>Wishlist</span>
        </div>

        <h1 className="sa-section-h2" style={{ fontSize: 38, marginBottom: 24 }}>
          Wishlist
        </h1>

        {items.length === 0 ? (
          <div className="sa-cart-card" style={{ textAlign: 'center', padding: 52 }}>
            <Heart size={44} color="#929ab9" style={{ margin: '0 auto 14px' }} />
            <h2 style={{ fontSize: 22, marginBottom: 10 }}>Your Wishlist is currently empty.</h2>
            <p style={{ color: '#4e4d63', marginBottom: 22 }}>
              Save your favorite ScanAvenger wireless barcode scanners to compare or purchase later.
            </p>
            <Link to="/barcode-scanners/" className="sa-btn sa-btn-primary">
              Return to Shop
            </Link>
          </div>
        ) : (
          <div className="sa-cart-card">
            {items.map((p) => (
              <div key={p.id} className="sa-cart-item-row">
                <div className="sa-cart-item-info">
                  <button
                    type="button"
                    className="sa-cart-remove"
                    aria-label="Remove from wishlist"
                    onClick={() => toggleWishlist(p.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                  <Link to={`/product/${p.slug}/`}>
                    <img src={p.images[0]} alt={p.name} className="sa-cart-thumb" />
                  </Link>
                  <div>
                    <Link to={`/product/${p.slug}/`} style={{ fontWeight: 700, fontSize: 16.5 }}>
                      {p.name}
                    </Link>
                    <div style={{ fontSize: 14, color: p.inStock ? '#166534' : '#dc2626', fontWeight: 600, marginTop: 4 }}>
                      {p.inStock ? 'In Stock' : 'Out of Stock'}
                    </div>
                  </div>
                </div>
                <div className="sa-cart-item-right">
                  <strong style={{ fontSize: 18 }}>${p.price.toFixed(2)}</strong>
                  <button
                    type="button"
                    className="sa-btn sa-btn-primary"
                    disabled={!p.inStock}
                    onClick={() => addToCart(p, 1, false)}
                    style={{ padding: '11px 18px', fontSize: 14 }}
                  >
                    <ShoppingCart size={15} />
                    <span>Add to Cart</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
