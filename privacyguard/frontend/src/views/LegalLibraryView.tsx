import React, { useState } from 'react';
import {
  BookOpen,
  Scale,
  ExternalLink,
  Search,
  ShieldCheck,
  ChevronRight,
  Bookmark,
} from 'lucide-react';
import { LegalReferenceItem } from '../types';

interface LegalLibraryViewProps {
  legalRefs: LegalReferenceItem[];
}

export const LegalLibraryView: React.FC<LegalLibraryViewProps> = ({ legalRefs }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRef, setSelectedRef] = useState<LegalReferenceItem>(legalRefs[0]);

  const filtered = legalRefs.filter((l) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return l.title.toLowerCase().includes(q) || l.shortTitle.toLowerCase().includes(q) || l.provisions.some((p) => p.toLowerCase().includes(q));
    }
    return true;
  });

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 className="page-title">Legal & Regulatory Reference Library</h1>
          <p className="page-subtitle">
            Authoritative statutory texts, CERT-In directions, NITI Aayog AI principles, and regulatory guidelines.
          </p>
        </div>
      </div>

      <div className="grid-3" style={{ gridTemplateColumns: '1fr 2fr', alignItems: 'start', gap: '24px' }}>
        {/* Left Column: Reference List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div className="glass-card" style={{ padding: '12px' }}>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                className="input-search"
                style={{ width: '100%', paddingLeft: '32px', fontSize: '0.8rem', height: '34px' }}
                placeholder="Search legal instruments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {filtered.map((ref) => {
            const isSelected = selectedRef?.id === ref.id;
            return (
              <div
                key={ref.id}
                className="glass-card"
                style={{
                  padding: '16px',
                  cursor: 'pointer',
                  border: isSelected ? '1px solid var(--primary)' : '1px solid var(--border-subtle)',
                  background: isSelected ? 'rgba(99, 102, 241, 0.1)' : 'var(--bg-glass)',
                }}
                onClick={() => setSelectedRef(ref)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <Bookmark size={14} color={isSelected ? 'var(--primary)' : 'var(--text-muted)'} />
                  <span style={{ fontSize: '0.875rem', fontWeight: 700, color: isSelected ? '#fff' : 'var(--text-primary)' }}>
                    {ref.shortTitle}
                  </span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.3 }}>
                  {ref.documentType} • {ref.jurisdiction}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Selected Instrument Provisions */}
        {selectedRef && (
          <div className="glass-card" style={{ padding: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div>
                <span className="badge badge-primary" style={{ marginBottom: '8px' }}>{selectedRef.documentType}</span>
                <h2 style={{ fontSize: '1.3rem', marginBottom: '6px' }}>{selectedRef.title}</h2>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Status: <strong style={{ color: 'var(--success)' }}>{selectedRef.status}</strong>
                </div>
              </div>
              {selectedRef.sourceUrl && (
                <a
                  href={selectedRef.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary btn-sm"
                  style={{ gap: '6px' }}
                >
                  Official Gazette <ExternalLink size={14} />
                </a>
              )}
            </div>

            <div style={{ margin: '20px 0', borderTop: '1px solid var(--border-subtle)', paddingTop: '16px' }}>
              <h3 style={{ fontSize: '1rem', color: 'var(--accent-cyan)', marginBottom: '12px' }}>
                Key Statutory Provisions & Compliance Mandates
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {selectedRef.provisions.map((provision, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '12px 16px',
                      borderRadius: 'var(--radius-md)',
                      background: 'rgba(15, 23, 42, 0.6)',
                      border: '1px solid var(--border-subtle)',
                      fontSize: '0.85rem',
                      lineHeight: 1.45,
                    }}
                  >
                    {provision}
                  </div>
                ))}
              </div>
            </div>

            <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' }}>
              <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                Mapped Platform Controls
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {selectedRef.relatedControlIds.map((cid, idx) => (
                  <span key={idx} className="badge badge-primary">
                    Control {cid}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
