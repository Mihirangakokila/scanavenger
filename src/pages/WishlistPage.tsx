import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, X } from 'lucide-react';
import productsData from '../data/products.json';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { InlineAuthSection } from '../components/AuthModals';

const DEFAULT_TITLE = 'Wireless Barcode Scanners | Bluetooth Barcode & QR Scanners';

export const WishlistPage: React.FC = () => {
  const { user, wishlist, toggleWishlist, addToCart, formatPrice } = useStore();
  const allProducts = productsData as Product[];
  const items = allProducts.filter((p) => wishlist.includes(p.id));

  useEffect(() => {
    document.title = 'Wishlist - ScanAvenger';
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, []);

  if (!user && items.length === 0) {
    return <InlineAuthSection showShopLink />;
  }

  return (
    <section id="section-3-34" className="sa-wishlist-sec">
      <div className="sa-container">
        <div className="sa-wishlist-head">
          <Heart size={32} color="#0602c1" />
          <h1 className="sa-wishlist-h1">Wishlist</h1>
        </div>

        {items.length === 0 ? (
          <div className="sa-wishlist-empty">
            <p className="sa-wishlist-empty-msg">Your Wishlist is currently empty.</p>
            <Link to="/barcode-scanners/" className="sa-wishlist-return-btn">
              Return To Shop
            </Link>
          </div>
        ) : (
          <div className="sa-tinvwl-wrap">
            <table className="sa-tinvwl-table">
              <thead>
                <tr>
                  <th className="sa-tinv-remove" aria-label="Remove" />
                  <th className="sa-tinv-thumb" aria-label="Product image" />
                  <th className="sa-tinv-name">Product Name</th>
                  <th className="sa-tinv-price">Unit Price</th>
                  <th className="sa-tinv-stock">Stock Status</th>
                  <th className="sa-tinv-action" aria-label="Action" />
                </tr>
              </thead>
              <tbody>
                {items.map((p) => (
                  <tr key={p.id}>
                    <td className="sa-tinv-remove">
                      <button
                        type="button"
                        className="sa-tinv-remove-btn"
                        aria-label={`Remove ${p.name} from wishlist`}
                        onClick={() => toggleWishlist(p.id)}
                      >
                        <X size={16} />
                      </button>
                    </td>
                    <td className="sa-tinv-thumb">
                      <Link to={`/product/${p.slug}/`}>
                        <img src={p.images[0]} alt={p.name} />
                      </Link>
                    </td>
                    <td className="sa-tinv-name" data-label="Product Name">
                      <Link to={`/product/${p.slug}/`}>{p.name}</Link>
                    </td>
                    <td className="sa-tinv-price" data-label="Unit Price">
                      <strong>{formatPrice(p.price)}</strong>
                    </td>
                    <td className="sa-tinv-stock" data-label="Stock Status">
                      <span className={p.inStock ? 'is-instock' : 'is-out'}>
                        {p.inStock ? 'In Stock' : 'Out of Stock'}
                      </span>
                    </td>
                    <td className="sa-tinv-action">
                      <button
                        type="button"
                        className="sa-tinv-add-btn"
                        disabled={!p.inStock}
                        onClick={() => addToCart(p, 1, false)}
                      >
                        <ShoppingCart size={16} />
                        <span>Add to Cart</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
