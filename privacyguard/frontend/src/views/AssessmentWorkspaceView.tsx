import React, { useState } from 'react';
import {
  ClipboardList,
  Plus,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
  Cpu,
  Layers,
} from 'lucide-react';
import { AssessmentItem } from '../types';

interface AssessmentWorkspaceViewProps {
  assessments: AssessmentItem[];
  onNavigate: (view: string) => void;
}

export const AssessmentWorkspaceView: React.FC<AssessmentWorkspaceViewProps> = ({
  assessments,
  onNavigate,
}) => {
  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<'dpdp' | 'ai_governance' | 'combined'>('dpdp');
  const [newScope, setNewScope] = useState('');

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 className="page-title">Assessments Workspace</h1>
          <p className="page-subtitle">
            Manage scoped compliance audits, track implementation milestones, and generate verification certificates.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} />
          New Assessment
        </button>
      </div>

      {/* Assessment Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {assessments.map((asm) => (
          <div key={asm.id} className="glass-card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  background: asm.type === 'dpdp' ? 'var(--primary-light)' : 'var(--accent-cyan-light)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  {asm.type === 'dpdp' ? (
                    <ShieldCheck size={24} color="var(--primary)" />
                  ) : (
                    <Cpu size={24} color="var(--accent-cyan)" />
                  )}
                </div>
                <div>
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '4px' }}>{asm.name}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <span>Scope: <strong style={{ color: 'var(--text-secondary)' }}>{asm.scope}</strong></span>
                    <span>•</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Calendar size={13} /> {asm.period.startDate} to {asm.period.endDate}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <span className="badge badge-yes" style={{ marginBottom: '6px' }}>{asm.status}</span>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff' }}>
                  {asm.readinessScore}% <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>Ready</span>
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div style={{ margin: '16px 0' }}>
              <div style={{ width: '100%', height: '10px', background: 'rgba(255,255,255,0.06)', borderRadius: '5px', overflow: 'hidden', display: 'flex' }}>
                <div style={{ width: `${(asm.implementedCount / asm.totalControls) * 100}%`, background: 'var(--success)' }} title="Implemented" />
                <div style={{ width: `${(asm.inProgressCount / asm.totalControls) * 100}%`, background: 'var(--warning)' }} title="In Progress" />
                <div style={{ width: `${(asm.notImplementedCount / asm.totalControls) * 100}%`, background: 'var(--danger)' }} title="Missing" />
              </div>
            </div>

            {/* Metric Pills & Action */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ display: 'flex', gap: '16px', fontSize: '0.85rem' }}>
                <div>Total: <strong>{asm.totalControls}</strong></div>
                <div><span style={{ color: 'var(--success)' }}>●</span> Implemented: <strong>{asm.implementedCount}</strong></div>
                <div><span style={{ color: 'var(--warning)' }}>●</span> In Progress: <strong>{asm.inProgressCount}</strong></div>
                <div><span style={{ color: 'var(--danger)' }}>●</span> Missing: <strong>{asm.notImplementedCount}</strong></div>
              </div>

              <button
                className="btn btn-secondary btn-sm"
                onClick={() => onNavigate(asm.type === 'dpdp' ? 'dpdp_checklist' : 'ai_checklist')}
              >
                Open Checklist <ArrowRight size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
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
            <h3 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Initialize New Assessment</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Assessment Name</label>
                <input
                  type="text"
                  className="text-input"
                  style={{ width: '100%' }}
                  placeholder="e.g. Q4 2026 DPDP Regulatory Audit"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Framework Type</label>
                <select
                  className="select-input"
                  style={{ width: '100%' }}
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as any)}
                >
                  <option value="dpdp">India DPDP Act, 2023</option>
                  <option value="ai_governance">Responsible AI & Model Risk</option>
                  <option value="combined">Combined DPDP + AI Audit</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Operational Scope</label>
                <input
                  type="text"
                  className="text-input"
                  style={{ width: '100%' }}
                  placeholder="e.g. Customer Data Lake & Payment Gateways"
                  value={newScope}
                  onChange={(e) => setNewScope(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setShowModal(false);
                  alert('Assessment initialized successfully!');
                }}
              >
                Create Assessment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
