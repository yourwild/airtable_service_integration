'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Sparkles, ArrowRight, Layers, LayoutDashboard } from 'lucide-react';
import InquiryModal from '@/components/InquiryModal';
import styles from './page.module.css';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [isMockMode, setIsMockMode] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await fetch('/api/products');
        if (!res.ok) {
          throw new Error('Failed to fetch product catalog');
        }
        const data = await res.json();
        setProducts(data.products || []);
        setIsMockMode(data.isMockMode);
      } catch (err) {
        console.error('Error fetching products:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  // Filter products by selected category
  const filteredProducts = selectedCategory === 'All'
    ? products
    : products.filter(p => p.Category === selectedCategory);

  // Get list of unique categories
  const categories = ['All', ...new Set(products.map(p => p.Category))];

  return (
    <div className={styles.container}>
      <main className={styles.main}>
        {/* Hero Section */}
        <section className={styles.hero}>
          <div className={`${styles.statusIndicator} ${isMockMode ? styles.mock : styles.live}`}>
            <span className={styles.statusDot} />
            {isMockMode ? 'Mock Mode (No Credentials)' : 'Airtable Live Integration Active'}
          </div>
          <h1 className={styles.title}>
            Discover <span className="text-gradient">Premium Products</span>
          </h1>
          <p className={styles.subtitle}>
            Explore our curated selection of high-end workspace essentials. Click on any item to submit a dynamic service inquiry routed directly to Airtable.
          </p>
        </section>

        {/* Navigation & Controls */}
        <section className={styles.controls}>
          <div className={styles.tabs}>
            {loading ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '14px', padding: '8px 16px' }}>
                Loading categories...
              </div>
            ) : (
              categories.map(category => (
                <button
                  key={category}
                  className={`${styles.tab} ${selectedCategory === category ? styles.active : ''}`}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))
            )}
          </div>
          
          <Link href="/admin" className={styles.adminLink}>
            <LayoutDashboard size={16} />
            Admin Portal
            <ArrowRight size={14} />
          </Link>
        </section>

        {/* Products Grid */}
        {loading ? (
          <div className={styles.loadingContainer}>
            <div className={styles.spinner} />
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>Retrieving products from database...</p>
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--danger)' }}>
            <h3>⚠️ Error loading products</h3>
            <p style={{ marginTop: '8px', opacity: 0.8 }}>{error}</p>
          </div>
        ) : (
          <div className={styles.grid}>
            {filteredProducts.map(product => (
              <article key={product.id} className={styles.card}>
                <div className={styles.imageWrapper}>
                  {product.ImageUrl ? (
                    <img
                      src={product.ImageUrl}
                      alt={product.Name}
                      className={styles.cardImage}
                      loading="lazy"
                    />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#181926' }}>
                      <Layers size={40} color="var(--text-muted)" />
                    </div>
                  )}
                  <span className={styles.categoryTag}>{product.Category}</span>
                </div>
                
                <div className={styles.cardContent}>
                  <div className={styles.cardHeader}>
                    <h3 className={styles.cardTitle}>{product.Name}</h3>
                    <span className={styles.price}>${product.Price.toFixed(2)}</span>
                  </div>
                  <p className={styles.description}>{product.Description}</p>
                  
                  <div className={styles.cardFooter}>
                    <span className={`${styles.badge} ${
                      product.Status === 'In Stock' ? styles.inStock :
                      product.Status === 'Low Stock' ? styles.lowStock :
                      styles.outOfStock
                    }`}>
                      {product.Status}
                    </span>
                    <button
                      className={styles.actionButton}
                      onClick={() => setSelectedProduct(product)}
                      disabled={product.Status === 'Out of Stock'}
                    >
                      Inquire Service
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {/* Footer Section */}
      <footer className={styles.footer}>
        <div className={styles.footerContent}>
          <p>© 2026 Airtable Dynamic Integration. All rights reserved.</p>
          <div className={styles.techStack}>
            <span>Next.js App Router</span>
            <span>Airtable REST API</span>
            <span>Nodemailer / Gmail</span>
            <span>CSS Modules</span>
          </div>
        </div>
      </footer>

      {/* Inquiry Modal */}
      {selectedProduct && (
        <InquiryModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
}
