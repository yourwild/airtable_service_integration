'use client';

import { useState } from 'react';
import { X, Send, Check } from 'lucide-react';
import styles from './InquiryModal.module.css';

export default function InquiryModal({ product, onClose }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !message) return;

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ClientName: name,
          ClientEmail: email,
          Message: message,
          ProductId: product.id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      setSubmitted(true);
    } catch (err) {
      console.error('Error submitting inquiry form:', err);
      setError(err.message || 'Failed to submit your inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2>Service Inquiry</h2>
          <button className={styles.closeButton} onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <div className={styles.body}>
          {submitted ? (
            <div className={styles.successContainer}>
              <div className={styles.successIcon}>
                <Check size={32} />
              </div>
              <h3>Inquiry Submitted!</h3>
              <p>
                Thank you! Your service inquiry for <strong>{product.Name}</strong> has been logged in Airtable, and confirmation emails are processing.
              </p>
              <button className={styles.doneButton} onClick={onClose}>
                Return to Catalog
              </button>
            </div>
          ) : (
            <>
              <div className={styles.productSummary}>
                {product.ImageUrl && (
                  <img
                    src={product.ImageUrl}
                    alt={product.Name}
                    className={styles.productThumbnail}
                  />
                )}
                <div className={styles.productDetails}>
                  <h3>{product.Name}</h3>
                  <span>{product.Category} • ${product.Price.toFixed(2)}</span>
                </div>
              </div>

              <form className={styles.form} onSubmit={handleSubmit}>
                <div className={styles.fieldGroup}>
                  <label htmlFor="client-name">Your Name</label>
                  <input
                    id="client-name"
                    type="text"
                    required
                    placeholder="Enter your full name"
                    className={styles.input}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={submitting}
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label htmlFor="client-email">Email Address</label>
                  <input
                    id="client-email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    className={styles.input}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={submitting}
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label htmlFor="inquiry-message">How can we help you?</label>
                  <textarea
                    id="inquiry-message"
                    required
                    placeholder="Describe your inquiry, custom sizing or questions about the product..."
                    className={styles.textarea}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    disabled={submitting}
                  />
                </div>

                {error && (
                  <div style={{ color: 'var(--danger)', fontSize: '14px', fontWeight: '500' }}>
                    ⚠️ {error}
                  </div>
                )}

                <button
                  type="submit"
                  className={styles.submitButton}
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <div className={styles.loadingSpinner} />
                      Submitting to Airtable...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Send Service Request
                    </>
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
