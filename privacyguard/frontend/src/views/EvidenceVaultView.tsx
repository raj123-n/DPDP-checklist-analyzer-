import React, { useState } from 'react';
import {
  FolderLock,
  UploadCloud,
  FileCheck,
  FileText,
  Search,
  CheckCircle2,
  Clock,
  Download,
  Tag,
  Plus,
} from 'lucide-react';
import { EvidenceItem } from '../types';

interface EvidenceVaultViewProps {
  evidence: EvidenceItem[];
  onAddEvidence: (ev: Omit<EvidenceItem, 'id' | 'uploadDate'>) => void;
}

export const EvidenceVaultView: React.FC<EvidenceVaultViewProps> = ({
  evidence,
  onAddEvidence,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newFilename, setNewFilename] = useState('');
  const [newControlId, setNewControlId] = useState('1.1');
  const [newCategory, setNewCategory] = useState('Governance & Board Approvals');

  const filtered = evidence.filter((e) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        e.title.toLowerCase().includes(q) ||
        e.filename.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        e.linkedControlId.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 className="page-title">Evidence Vault & Document Repository</h1>
          <p className="page-subtitle">
            Tamper-evident audit artifact repository linking approved policies, board resolutions, and VAPT logs to controls.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowUploadModal(true)}>
          <UploadCloud size={16} /> Upload New Evidence
        </button>
      </div>

      {/* Search Bar */}
      <div className="glass-card" style={{ padding: '16px 20px', marginBottom: '20px' }}>
        <div style={{ position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="input-search"
            style={{ width: '100%', paddingLeft: '38px' }}
            placeholder="Search evidence files by title, filename, tag, or control ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Evidence Table */}
      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ background: 'rgba(0,0,0,0.3)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>
              <th style={{ padding: '14px 20px' }}>Document Name</th>
              <th style={{ padding: '14px 20px' }}>Category</th>
              <th style={{ padding: '14px 20px' }}>Linked Control</th>
              <th style={{ padding: '14px 20px' }}>Uploaded By</th>
              <th style={{ padding: '14px 20px' }}>Status</th>
              <th style={{ padding: '14px 20px', textAlign: 'right' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => (
              <tr key={item.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <td style={{ padding: '14px 20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <FileText size={18} color="var(--primary)" />
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{item.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.filename} ({item.fileSize})</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding: '14px 20px', color: 'var(--text-secondary)' }}>
                  {item.category}
                </td>
                <td style={{ padding: '14px 20px' }}>
                  <span className="badge badge-primary">Control {item.linkedControlId}</span>
                </td>
                <td style={{ padding: '14px 20px', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                  <div>{item.uploadedBy}</div>
                  <div style={{ fontSize: '0.7rem' }}>{item.uploadDate}</div>
                </td>
                <td style={{ padding: '14px 20px' }}>
                  {item.status === 'approved' ? (
                    <span className="badge badge-yes"><CheckCircle2 size={12} /> Approved</span>
                  ) : (
                    <span className="badge badge-in_progress"><Clock size={12} /> Pending</span>
                  )}
                </td>
                <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => alert(`Simulating authenticated download of: ${item.filename}`)}
                  >
                    <Download size={14} /> Download
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showUploadModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
        }}>
          <div className="glass-card" style={{ width: '500px', maxWidth: '90%' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Upload Compliance Evidence</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Document Title</label>
                <input
                  type="text"
                  className="text-input"
                  style={{ width: '100%' }}
                  placeholder="e.g. Bilingual Privacy Notice Screenshots"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>File Name / Attached PDF</label>
                <input
                  type="text"
                  className="text-input"
                  style={{ width: '100%' }}
                  placeholder="e.g. Privacy_Notice_v2_Hindi_English.pdf"
                  value={newFilename}
                  onChange={(e) => setNewFilename(e.target.value)}
                />
              </div>

              <div className="grid-2">
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Linked Control ID</label>
                  <input
                    type="text"
                    className="text-input"
                    style={{ width: '100%' }}
                    placeholder="e.g. 2.1 or ai-1.1"
                    value={newControlId}
                    onChange={(e) => setNewControlId(e.target.value)}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Category</label>
                  <select
                    className="select-input"
                    style={{ width: '100%' }}
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                  >
                    <option value="Governance & Board Approvals">Governance & Board Approvals</option>
                    <option value="Notice & Disclosures">Notice & Disclosures</option>
                    <option value="Security Architecture">Security Architecture</option>
                    <option value="Incident Response">Incident Response</option>
                    <option value="AI Ethics & Oversight">AI Ethics & Oversight</option>
                  </select>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button className="btn btn-outline" onClick={() => setShowUploadModal(false)}>Cancel</button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  if (!newTitle) return;
                  onAddEvidence({
                    title: newTitle,
                    filename: newFilename || `${newTitle.replace(/\s+/g, '_')}.pdf`,
                    category: newCategory,
                    linkedControlId: newControlId,
                    fileSize: '2.4 MB',
                    uploadedBy: 'Compliance Officer',
                    status: 'approved',
                    tags: ['DPDP', 'Audit-Verified'],
                  });
                  setShowUploadModal(false);
                }}
              >
                Upload & Store
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
