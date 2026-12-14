import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes, useParams } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import industriesData from './data/industries.json';
import helpData from './data/helpCenter.json';

// Route-level code-splitting for faster initial load & Core Web Vitals
const ShopPage = lazy(() => import('./pages/ShopPage').then((m) => ({ default: m.ShopPage })));
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const ComparisonPage = lazy(() =>
  import('./pages/ComparisonPage').then((m) => ({ default: m.ComparisonPage }))
);
const IndustryPage = lazy(() =>
  import('./pages/IndustryPage').then((m) => ({ default: m.IndustryPage }))
);
const CartPage = lazy(() => import('./pages/CartPage').then((m) => ({ default: m.CartPage })));
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const WishlistPage = lazy(() =>
  import('./pages/WishlistPage').then((m) => ({ default: m.WishlistPage }))
);
const MyAccountPage = lazy(() =>
  import('./pages/MyAccountPage').then((m) => ({ default: m.MyAccountPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const HelpCenterPage = lazy(() =>
  import('./pages/HelpCenterPage').then((m) => ({ default: m.HelpCenterPage }))
);
const HelpArticlePage = lazy(() =>
  import('./pages/HelpArticlePage').then((m) => ({ default: m.HelpArticlePage }))
);
const UserManualsPage = lazy(() =>
  import('./pages/UserManualsPage').then((m) => ({ default: m.UserManualsPage }))
);
const FaqsPage = lazy(() => import('./pages/FaqsPage').then((m) => ({ default: m.FaqsPage })));
const VideosPage = lazy(() =>
  import('./pages/VideosPage').then((m) => ({ default: m.VideosPage }))
);
const BlogListPage = lazy(() =>
  import('./pages/BlogPages').then((m) => ({ default: m.BlogListPage }))
);
const BlogPostPage = lazy(() =>
  import('./pages/BlogPages').then((m) => ({ default: m.BlogPostPage }))
);

const AboutUsPage = lazy(() =>
  import('./pages/CorporatePages').then((m) => ({ default: m.AboutUsPage }))
);
const BecomePartnerPage = lazy(() =>
  import('./pages/CorporatePages').then((m) => ({ default: m.BecomePartnerPage }))
);
const CloverPage = lazy(() =>
  import('./pages/CorporatePages').then((m) => ({ default: m.CloverPage }))
);
const ContactPage = lazy(() =>
  import('./pages/CorporatePages').then((m) => ({ default: m.ContactPage }))
);
const JobOpportunitiesPage = lazy(() =>
  import('./pages/CorporatePages').then((m) => ({ default: m.JobOpportunitiesPage }))
);
const OurPartnersPage = lazy(() =>
  import('./pages/CorporatePages').then((m) => ({ default: m.OurPartnersPage }))
);
const OurStoryPage = lazy(() =>
  import('./pages/CorporatePages').then((m) => ({ default: m.OurStoryPage }))
);
const PrivacyPolicyPage = lazy(() =>
  import('./pages/CorporatePages').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const ReturnPolicyPage = lazy(() =>
  import('./pages/CorporatePages').then((m) => ({ default: m.ReturnPolicyPage }))
);
const SupportPage = lazy(() =>
  import('./pages/CorporatePages').then((m) => ({ default: m.SupportPage }))
);
const TermsPage = lazy(() =>
  import('./pages/CorporatePages').then((m) => ({ default: m.TermsPage }))
);
const WarrantyPage = lazy(() =>
  import('./pages/CorporatePages').then((m) => ({ default: m.WarrantyPage }))
);

const INDUSTRY_SLUGS = Object.keys(industriesData);

const RouteFallback: React.FC = () => (
  <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', fontSize: 15 }}>
    Loading…
  </div>
);

export const App: React.FC = () => {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            {/* Standalone Admin Dashboard (no storefront header/footer/announcement bar) */}
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/" element={<AdminDashboardPage />} />

            {/* Storefront Routes */}
            <Route
              path="*"
              element={
                <Layout>
                  <Suspense fallback={<RouteFallback />}>
                    <Routes>
                      {/* Homepage */}
                      <Route path="/" element={<HomePage />} />

                      {/* Shop & Categories */}
                      <Route path="/barcode-scanners" element={<ShopPage />} />
                      <Route path="/barcode-scanners/" element={<ShopPage />} />
                      <Route path="/barcode-scanners/:slug" element={<CategoryShopWrapper />} />
                      <Route path="/barcode-scanners/:slug/" element={<CategoryShopWrapper />} />
                      <Route path="/open-box-scanners" element={<ShopPage openBoxOnly />} />
                      <Route path="/open-box-scanners/" element={<ShopPage openBoxOnly />} />
                      <Route path="/product-category/:slug" element={<CategoryShopWrapper />} />
                      <Route path="/product-category/:slug/" element={<CategoryShopWrapper />} />

                      {/* Product Detail Pages */}
                      <Route path="/product/:slug" element={<ProductDetailPage />} />
                      <Route path="/product/:slug/" element={<ProductDetailPage />} />

                      {/* Side-by-Side Comparison */}
                      <Route path="/side-by-side-comparison" element={<ComparisonPage />} />
                      <Route path="/side-by-side-comparison/" element={<ComparisonPage />} />

                      {/* E-Commerce Flows */}
                      <Route path="/cart" element={<CartPage />} />
                      <Route path="/cart/" element={<CartPage />} />
                      <Route path="/new-cart" element={<CartPage />} />
                      <Route path="/new-cart/" element={<CartPage />} />
                      <Route path="/checkout" element={<CheckoutPage />} />
                      <Route path="/checkout/" element={<CheckoutPage />} />
                      <Route path="/wishlist" element={<WishlistPage />} />
                      <Route path="/wishlist/" element={<WishlistPage />} />
                      <Route path="/my-account" element={<MyAccountPage />} />
                      <Route path="/my-account/*" element={<MyAccountPage />} />

                      {/* Help Center & All Help Guides */}
                      <Route path="/help" element={<HelpCenterPage />} />
                      <Route path="/help/" element={<HelpCenterPage />} />
                      {helpData.articles.map((art) => (
                        <React.Fragment key={art.path}>
                          <Route path={art.path} element={<HelpArticlePage path={art.path} />} />
                          <Route
                            path={art.path.replace(/\/$/, '')}
                            element={<HelpArticlePage path={art.path} />}
                          />
                        </React.Fragment>
                      ))}

                      {/* Manuals, FAQs, Videos & Legacy Live Aliases */}
                      <Route path="/user-manuals" element={<UserManualsPage />} />
                      <Route path="/user-manuals/" element={<UserManualsPage />} />
                      <Route path="/faqs" element={<FaqsPage />} />
                      <Route path="/faqs/" element={<FaqsPage />} />
                      <Route path="/faq" element={<FaqsPage />} />
                      <Route path="/faq/" element={<FaqsPage />} />
                      <Route path="/how-to-videos" element={<VideosPage />} />
                      <Route path="/how-to-videos/" element={<VideosPage />} />
                      <Route path="/videos" element={<VideosPage />} />
                      <Route path="/videos/" element={<VideosPage />} />

                      {/* Support, Clover, Corporate & Legal Pages */}
                      <Route path="/support" element={<SupportPage />} />
                      <Route path="/support/" element={<SupportPage />} />
                      <Route path="/clover" element={<CloverPage />} />
                      <Route path="/clover/" element={<CloverPage />} />
                      <Route path="/our-story" element={<OurStoryPage />} />
                      <Route path="/our-story/" element={<OurStoryPage />} />
                      <Route path="/our-partners" element={<OurPartnersPage />} />
                      <Route path="/our-partners/" element={<OurPartnersPage />} />
                      <Route path="/about-us" element={<AboutUsPage />} />
                      <Route path="/about-us/" element={<AboutUsPage />} />
                      <Route path="/job-opportunities" element={<JobOpportunitiesPage />} />
                      <Route path="/job-opportunities/" element={<JobOpportunitiesPage />} />
                      <Route path="/contact" element={<ContactPage />} />
                      <Route path="/contact/" element={<ContactPage />} />
                      <Route path="/become-a-partner" element={<BecomePartnerPage />} />
                      <Route path="/become-a-partner/" element={<BecomePartnerPage />} />
                      <Route path="/warranty" element={<WarrantyPage />} />
                      <Route path="/warranty/" element={<WarrantyPage />} />
                      <Route path="/refunds-returns-policy" element={<ReturnPolicyPage />} />
                      <Route path="/refunds-returns-policy/" element={<ReturnPolicyPage />} />
                      <Route path="/refund_returns" element={<ReturnPolicyPage />} />
                      <Route path="/refund_returns/" element={<ReturnPolicyPage />} />
                      <Route path="/terms-and-conditions" element={<TermsPage />} />
                      <Route path="/terms-and-conditions/" element={<TermsPage />} />
                      <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                      <Route path="/privacy-policy/" element={<PrivacyPolicyPage />} />

                      {/* All 29 Industry Landing Pages */}
                      {INDUSTRY_SLUGS.map((slug) => (
                        <React.Fragment key={slug}>
                          <Route path={`/${slug}`} element={<IndustryPage slug={slug} />} />
                          <Route path={`/${slug}/`} element={<IndustryPage slug={slug} />} />
                        </React.Fragment>
                      ))}

                      {/* Blog */}
                      <Route path="/blog" element={<BlogListPage />} />
                      <Route path="/blog/" element={<BlogListPage />} />
                      <Route path="/blog/page/:pageNum" element={<BlogListPage />} />
                      <Route path="/blog/page/:pageNum/" element={<BlogListPage />} />
                      <Route path="/blog/:slug" element={<BlogPostPage />} />
                      <Route path="/blog/:slug/" element={<BlogPostPage />} />

                      {/* 404 Page (1:1 Oxygen 2934 template with Error 404 breadcrumb) */}
                      <Route path="*" element={<ShopPage is404 />} />
                    </Routes>
                  </Suspense>
                </Layout>
              }
            />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </StoreProvider>
  );
};

const CategoryShopWrapper: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  return <ShopPage categorySlug={slug} />;
};

export default App;
