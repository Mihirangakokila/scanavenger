import React, { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import blogPosts from '../data/blogPosts.json';
import { applyRouteSeo } from '../utils/seo';

const DEFAULT_TITLE = 'Wireless Barcode Scanners | Bluetooth Barcode & QR Scanners';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatBlogDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = parts[0];
  const monthIdx = Number(parts[1]) - 1;
  const day = parts[2].padStart(2, '0');
  const mon = MONTHS[monthIdx] || parts[1];
  return `${day} ${mon} ${year}`;
}

function formatExcerpt(raw: string, maxLen = 195): string {
  const clean = raw.replace(/\s*\[…\]|\s*\[&hellip;\]/g, '').trim();
  if (clean.length <= maxLen) return `${clean} ...`;
  return `${clean.slice(0, maxLen).trimEnd()} ...`;
}

export const BlogListPage: React.FC = () => {
  useEffect(() => {
    document.title = 'Blog - ScanAvenger';
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, []);

  const featuredPost = blogPosts[0];
  const remainingPosts = blogPosts.slice(1);

  return (
    <>
      <section id="section-3-87563" className="sa-blog-hero-sec">
        <div className="sa-container">
          <h1 className="sa-blog-h1">Blog</h1>
          <div className="sa-blog-sub">Latest Articles</div>

          {featuredPost && (
            <article className="sa-blog-featured-card">
              <div className="sa-blog-featured-media">
                <Link to={`/blog/${featuredPost.slug}/`}>
                  <img src={featuredPost.featuredImage} alt={featuredPost.title} />
                </Link>
              </div>
              <div className="sa-blog-featured-body">
                <Link to={`/blog/${featuredPost.slug}/`} className="sa-blog-card-link">
                  <h2 className="sa-blog-card-h2">{featuredPost.title}</h2>
                  <p className="sa-blog-excerpt">{formatExcerpt(featuredPost.excerpt, 195)}</p>
                </Link>
                <div className="sa-blog-meta">
                  <span>scanavenger</span>
                  <span>{formatBlogDate(featuredPost.date)}</span>
                </div>
              </div>
            </article>
          )}
        </div>
      </section>

      {remainingPosts.length > 0 && (
        <section id="section-35-87563" className="sa-blog-grid-sec">
          <div className="sa-container">
            <div className="sa-blog-grid">
              {remainingPosts.map((post) => (
                <Link
                  key={post.id}
                  to={`/blog/${post.slug}/`}
                  className="sa-blog-grid-card"
                >
                  {post.featuredImage && (
                    <div className="sa-blog-grid-media">
                      <img src={post.featuredImage} alt={post.title} />
                    </div>
                  )}
                  <div className="sa-blog-grid-body">
                    <h2 className="sa-blog-card-h2">{post.title}</h2>
                    <p className="sa-blog-excerpt">{formatExcerpt(post.excerpt, 195)}</p>
                    <div className="sa-blog-meta">
                      <span>scanavenger</span>
                      <span>
                        {formatBlogDate(post.date)}
                        <span className="sa-blog-date-dot">.</span>
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
};

export const BlogPostPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const post = blogPosts.find((p) => p.slug === slug) || blogPosts[0];
  const relatedPosts = blogPosts.filter((p) => p.slug !== post.slug);

  useEffect(() => {
    const title = `${post.title} - ScanAvenger`;
    document.title = title;
    applyRouteSeo({
      title,
      description: post.excerpt.replace(/\s*\[…\]|\s*\[&hellip;\]/g, '').trim(),
      pathname: `/blog/${post.slug}/`,
      ogType: 'article',
      ogImage: post.featuredImage,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: post.title,
        datePublished: post.date,
        author: { '@type': 'Organization', name: 'ScanAvenger' },
        publisher: { '@type': 'Organization', name: 'ScanAvenger' },
        image: post.featuredImage ? `https://scanavenger.com${post.featuredImage}` : undefined,
      },
    });
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [post]);

  const handleProseClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const anchor = (e.target as HTMLElement).closest('a');
    if (!anchor) return;
    const href = anchor.getAttribute('href') || '';
    if (href.startsWith('/')) {
      e.preventDefault();
      navigate(href);
    }
  };

  return (
    <section id="section-2-36" className="sa-blog-post-sec">
      <div className="sa-container">
        <div className="sa-blog-post-layout">
          <article className="sa-blog-post-main">
            <h1 className="sa-blog-post-h1">{post.title}</h1>
            {post.featuredImage && (
              <img
                src={post.featuredImage}
                alt={post.title}
                className="sa-blog-post-hero-img"
              />
            )}
            <div
              className="sa-article-prose sa-blog-post-prose"
              onClick={handleProseClick}
              dangerouslySetInnerHTML={{ __html: post.html }}
            />
            <div className="sa-blog-post-author">
              <div className="sa-blog-author-avatar" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                  <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
                </svg>
              </div>
              <span>scanavenger</span>
            </div>
          </article>

          <aside className="sa-blog-post-sidebar" aria-label="Related Posts">
            <h3 className="sa-blog-related-h3">Related Posts</h3>
            <div className="sa-blog-related-list">
              {relatedPosts.map((rp) => (
                <Link
                  key={rp.id}
                  to={`/blog/${rp.slug}/`}
                  className="sa-blog-related-item"
                >
                  {rp.featuredImage && <img src={rp.featuredImage} alt={rp.title} />}
                  <h4>{rp.title}</h4>
                  <div className="sa-blog-related-excerpt">
                    {formatExcerpt(rp.excerpt, 150)}
                  </div>
                </Link>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};
