import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import blogPosts from '../data/blogPosts.json';

export const BlogListPage: React.FC = () => {
  return (
    <section style={{ padding: '48px 0 80px', background: '#fff' }}>
      <div className="sa-container">
        <div className="sa-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span>Blog</span>
        </div>
        <h1 className="sa-section-h2" style={{ marginBottom: 32 }}>
          ScanAvenger Blog
        </h1>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
          {blogPosts.map((post) => (
            <article key={post.id} className="sa-product-card">
              {post.featuredImage && (
                <Link to={`/blog/${post.slug}/`} style={{ display: 'block', marginBottom: 16 }}>
                  <img
                    src={post.featuredImage}
                    alt={post.title}
                    style={{ width: '100%', height: 210, objectFit: 'cover', borderRadius: 8 }}
                  />
                </Link>
              )}
              <div style={{ fontSize: 13, color: '#86859b', marginBottom: 6 }}>{post.date}</div>
              <h2 style={{ fontSize: 20, marginBottom: 10 }}>
                <Link to={`/blog/${post.slug}/`}>{post.title}</Link>
              </h2>
              <p style={{ fontSize: 14.5, color: '#4e4d63', lineHeight: 1.55, marginBottom: 16 }}>
                {post.excerpt}
              </p>
              <Link
                to={`/blog/${post.slug}/`}
                style={{ color: '#0602c1', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 'auto' }}
              >
                <span>Read Article</span>
                <ArrowRight size={15} />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export const BlogPostPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = blogPosts.find((p) => p.slug === slug) || blogPosts[0];

  return (
    <section style={{ padding: '48px 0 80px', background: '#fff' }}>
      <div className="sa-container" style={{ maxWidth: 880 }}>
        <div className="sa-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/blog/">Blog</Link>
          <span>/</span>
          <span>{post.title}</span>
        </div>
        <Link
          to="/blog/"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#0602c1', fontWeight: 700, marginBottom: 20 }}
        >
          <ArrowLeft size={16} />
          <span>Back to Blog</span>
        </Link>

        <h1 className="sa-section-h2" style={{ fontSize: 38, marginBottom: 12 }}>
          {post.title}
        </h1>
        <div style={{ fontSize: 14, color: '#86859b', marginBottom: 24 }}>Published {post.date}</div>
        {post.featuredImage && (
          <img
            src={post.featuredImage}
            alt={post.title}
            style={{ width: '100%', maxHeight: 420, objectFit: 'cover', borderRadius: 14, marginBottom: 28 }}
          />
        )}
        <div
          className="sa-article-prose"
          dangerouslySetInnerHTML={{ __html: post.html }}
        />
      </div>
    </section>
  );
};
