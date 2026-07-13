'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, RefreshCw, Mail, CheckCircle2, AlertCircle, Inbox } from 'lucide-react';
import styles from './page.module.css';

export default function AdminDashboard() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [successToast, setSuccessToast] = useState(null);

  const fetchInquiries = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/inquiries');
      if (!res.ok) {
        throw new Error('Failed to retrieve client inquiries');
      }
      const data = await res.json();
      setInquiries(data || []);
    } catch (err) {
      console.error('Error fetching inquiries:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, []);

  const handleStatusChange = async (inquiryId, newStatus) => {
    setUpdatingId(inquiryId);
    setSuccessToast(null);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: inquiryId,
          Status: newStatus,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to update status');
      }

      // Update state locally
      setInquiries(prev => 
        prev.map(inq => inq.id === inquiryId ? { ...inq, Status: newStatus } : inq)
      );

      // Trigger Toast Notification
      setSuccessToast(`Inquiry status updated to "${newStatus}" in Airtable!`);
      setTimeout(() => setSuccessToast(null), 4000);
    } catch (err) {
      console.error('Error updating inquiry status:', err);
      alert(`Error updating Airtable record: ${err.message}`);
    } finally {
      setUpdatingId(null);
    }
  };

  // Compute metrics
  const totalInquiries = inquiries.length;
  const newCount = inquiries.filter(i => i.Status === 'New').length;
  const progressCount = inquiries.filter(i => i.Status === 'In Progress').length;
  const resolvedCount = inquiries.filter(i => i.Status === 'Resolved').length;

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.titleArea}>
          <Link href="/" className={styles.backButton}>
            <ArrowLeft size={16} />
            Back to Public Catalog
          </Link>
          <h1>Service Inquiries Portal</h1>
          <p>Manage and process client service requests saved directly in your Airtable base.</p>
        </div>

        <button 
          onClick={fetchInquiries} 
          className={styles.refreshButton}
          disabled={loading}
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh Data
        </button>
      </header>

      {/* Success Notification Toast */}
      {successToast && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--success)',
          borderRadius: 'var(--radius-sm)',
          padding: '12px 20px',
          color: 'var(--text-primary)',
          fontSize: '14px',
          fontWeight: '500',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.4)',
          zIndex: 1000,
          animation: 'fadeIn 0.3s ease-out forwards'
        }}>
          <CheckCircle2 size={18} color="var(--success)" />
          {successToast}
        </div>
      )}

      {/* Dashboard Stats */}
      <section className={styles.statsGrid}>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Total Inquiries</span>
          <span className={styles.statValue}>{totalInquiries}</span>
        </div>
        <div className={`${styles.statCard} ${styles.new}`}>
          <span className={styles.statLabel}>New Requests</span>
          <span className={styles.statValue}>{newCount}</span>
        </div>
        <div className={`${styles.statCard} ${styles.inProgress}`}>
          <span className={styles.statLabel}>In Progress</span>
          <span className={styles.statValue}>{progressCount}</span>
        </div>
        <div className={`${styles.statCard} ${styles.resolved}`}>
          <span className={styles.statLabel}>Resolved</span>
          <span className={styles.statValue}>{resolvedCount}</span>
        </div>
      </section>

      {/* Inquiries Table Card */}
      <main className={styles.contentCard}>
        <div className={styles.tableHeader}>
          <h2>Airtable Client Inquiries Logs</h2>
          {updatingId && (
            <span style={{ fontSize: '13px', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <RefreshCw size={12} className="animate-spin" /> Synchronizing with Airtable...
            </span>
          )}
        </div>

        {loading ? (
          <div className={styles.tableSpinner} />
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--danger)' }}>
            <AlertCircle size={32} style={{ margin: '0 auto 12px' }} />
            <h3>Failed to load database logs</h3>
            <p style={{ marginTop: '8px', opacity: 0.8 }}>{error}</p>
          </div>
        ) : inquiries.length === 0 ? (
          <div className={styles.emptyState}>
            <Inbox size={48} color="var(--text-muted)" />
            <h3>No inquiries found</h3>
            <p>Go back to the product catalog and submit an inquiry to populate this list.</p>
          </div>
        ) : (
          <div className={styles.inquiriesList}>
            {/* Table Header Row */}
            <div className={styles.inquiryRowHeader}>
              <div>Client Name</div>
              <div>Email Address</div>
              <div>Product</div>
              <div>Inquiry Details</div>
              <div>Airtable Status</div>
            </div>

            {/* Inquiries list */}
            {inquiries.map((inquiry) => (
              <div key={inquiry.id} className={styles.inquiryRow}>
                <div>
                  <span className={styles.clientName}>{inquiry.ClientName}</span>
                </div>
                
                <div>
                  <span className={styles.clientEmail}>
                    <Mail size={12} style={{ marginRight: '6px', display: 'inline' }} />
                    {inquiry.ClientEmail}
                  </span>
                </div>
                
                <div>
                  <span className={styles.productName}>{inquiry.ProductName}</span>
                </div>
                
                <div>
                  <p 
                    className={styles.messageText} 
                    title={inquiry.Message}
                  >
                    {inquiry.Message}
                  </p>
                </div>
                
                <div>
                  <div className={styles.statusSelectorWrapper}>
                    <select
                      className={`${styles.statusSelect} ${
                        inquiry.Status === 'New' ? styles.new :
                        inquiry.Status === 'In Progress' ? styles.inProgress :
                        styles.resolved
                      }`}
                      value={inquiry.Status}
                      onChange={(e) => handleStatusChange(inquiry.id, e.target.value)}
                      disabled={updatingId === inquiry.id}
                    >
                      <option value="New">New</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
