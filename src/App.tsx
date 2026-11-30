import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ComparisonPage } from './pages/ComparisonPage';
import { IndustryPage } from './pages/IndustryPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { WishlistPage } from './pages/WishlistPage';
import { MyAccountPage } from './pages/MyAccountPage';
import { HelpCenterPage } from './pages/HelpCenterPage';
import { HelpArticlePage } from './pages/HelpArticlePage';
import { UserManualsPage } from './pages/UserManualsPage';
import { FaqsPage } from './pages/FaqsPage';
import { VideosPage } from './pages/VideosPage';
import {
  AboutUsPage,
  BecomePartnerPage,
  ContactPage,
  GenericContentPage,
  JobOpportunitiesPage,
  OurPartnersPage,
  OurStoryPage,
  PrivacyPolicyPage,
  ReturnPolicyPage,
  TermsPage,
  WarrantyPage,
} from './pages/CorporatePages';
import { BlogListPage, BlogPostPage } from './pages/BlogPages';
import industriesData from './data/industries.json';
import helpData from './data/helpCenter.json';

const INDUSTRY_SLUGS = Object.keys(industriesData);

const GENERIC_SLUGS = [
  'support',
  'clover',
];

export const App: React.FC = () => {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            {/* Homepage */}
            <Route path="/" element={<HomePage />} />

            {/* Shop & Categories */}
            <Route path="/barcode-scanners" element={<ShopPage />} />
            <Route path="/barcode-scanners/" element={<ShopPage />} />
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

            {/* Help Center & All 9 Help Guides */}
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

            {/* Manuals, FAQs, Videos */}
            <Route path="/user-manuals" element={<UserManualsPage />} />
            <Route path="/user-manuals/" element={<UserManualsPage />} />
            <Route path="/faqs" element={<FaqsPage />} />
            <Route path="/faqs/" element={<FaqsPage />} />
            <Route path="/how-to-videos" element={<VideosPage />} />
            <Route path="/how-to-videos/" element={<VideosPage />} />

            {/* Corporate & Legal Pages */}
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
            {GENERIC_SLUGS.map((s) => (
              <React.Fragment key={s}>
                <Route path={`/${s}`} element={<GenericContentPage slug={s} />} />
                <Route path={`/${s}/`} element={<GenericContentPage slug={s} />} />
              </React.Fragment>
            ))}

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
            <Route path="/blog/:slug" element={<BlogPostPage />} />
            <Route path="/blog/:slug/" element={<BlogPostPage />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </StoreProvider>
  );
};

import { useParams } from 'react-router-dom';
const CategoryShopWrapper: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  return <ShopPage categorySlug={slug} />;
};

export default App;
