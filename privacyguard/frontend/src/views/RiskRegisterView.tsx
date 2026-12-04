import React, { useState } from 'react';
import {
  AlertTriangle,
  Plus,
  Filter,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ChevronRight,
  Flame,
} from 'lucide-react';
import { RiskFindingItem, RiskLevel } from '../types';

interface RiskRegisterViewProps {
  risks: RiskFindingItem[];
  onAddRisk: (risk: Omit<RiskFindingItem, 'id'>) => void;
}

export const RiskRegisterView: React.FC<RiskRegisterViewProps> = ({ risks, onAddRisk }) => {
  const [selectedSeverity, setSelectedSeverity] = useState<RiskLevel | 'all'>('all');
  const [showModal, setShowModal] = useState(false);

  // New risk form states
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Data Principal Rights');
  const [newLikelihood, setNewLikelihood] = useState(3);
  const [newImpact, setNewImpact] = useState(4);
  const [newOwner, setNewOwner] = useState('');
  const [newPlan, setNewPlan] = useState('');

  const filteredRisks = risks.filter((r) => {
    if (selectedSeverity !== 'all' && r.severity !== selectedSeverity) return false;
    return true;
  });

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 className="page-title">Enterprise Risk Register & Heatmap</h1>
          <p className="page-subtitle">
            Identify, score, and track personal data compliance exposures and algorithmic risks across operations.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Log Risk Finding
        </button>
      </div>

      {/* 5x5 Heatmap Preview & Summary */}
      <div className="grid-2" style={{ marginBottom: '24px' }}>
        {/* Heatmap Matrix Card */}
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Flame size={18} color="var(--danger)" /> 5x5 Likelihood vs Impact Matrix
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ISO 31000 Standard</span>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            gap: '6px',
            aspectRatio: '1.4',
            background: 'rgba(0,0,0,0.2)',
            padding: '12px',
            borderRadius: 'var(--radius-md)',
          }}>
            {/* 5x5 colored cells */}
            {[5, 4, 3, 2, 1].map((impact) =>
              [1, 2, 3, 4, 5].map((likelihood) => {
                const score = impact * likelihood;
                const cellColor =
                  score >= 16 ? 'rgba(239, 68, 68, 0.6)' :
                  score >= 10 ? 'rgba(245, 158, 11, 0.5)' :
                  score >= 5 ? 'rgba(99, 102, 241, 0.4)' :
                  'rgba(16, 185, 129, 0.3)';

                const cellRisks = risks.filter((r) => r.impact === impact && r.likelihood === likelihood);

                return (
                  <div
                    key={`${impact}-${likelihood}`}
                    style={{
                      background: cellColor,
                      borderRadius: '6px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: '#fff',
                      border: '1px solid rgba(255,255,255,0.05)',
                    }}
                    title={`Impact: ${impact}, Likelihood: ${likelihood} (Score: ${score})`}
                  >
                    <span>{score}</span>
                    {cellRisks.length > 0 && (
                      <span style={{
                        fontSize: '0.65rem',
                        background: '#fff',
                        color: '#000',
                        borderRadius: '10px',
                        padding: '1px 5px',
                        marginTop: '2px',
                      }}>
                        {cellRisks.length}
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '8px' }}>
            <span>← Low Impact / Low Likelihood</span>
            <span>Critical Exposure (Red) →</span>
          </div>
        </div>

        {/* Severity Metrics */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Risk Distribution by Severity</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              { level: 'critical', count: risks.filter((r) => r.severity === 'critical').length, color: 'var(--danger)', bg: 'badge-no' },
              { level: 'high', count: risks.filter((r) => r.severity === 'high').length, color: 'var(--warning)', bg: 'badge-in_progress' },
              { level: 'medium', count: risks.filter((r) => r.severity === 'medium').length, color: 'var(--primary)', bg: 'badge-primary' },
              { level: 'low', count: risks.filter((r) => r.severity === 'low').length, color: 'var(--success)', bg: 'badge-yes' },
            ].map((item) => (
              <div
                key={item.level}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface)',
                  cursor: 'pointer',
                  border: selectedSeverity === item.level ? '1px solid var(--border-active)' : '1px solid transparent',
                }}
                onClick={() => setSelectedSeverity(selectedSeverity === item.level ? 'all' : (item.level as any))}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className={`badge ${item.bg}`}>{item.level}</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 500, textTransform: 'capitalize' }}>{item.level} Severity Risks</span>
                </div>
                <span style={{ fontSize: '1.1rem', fontWeight: 700 }}>{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        {(['all', 'critical', 'high', 'medium', 'low'] as const).map((sev) => (
          <button
            key={sev}
            className={`btn btn-sm ${selectedSeverity === sev ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setSelectedSeverity(sev)}
            style={{ textTransform: 'capitalize' }}
          >
            {sev} ({sev === 'all' ? risks.length : risks.filter((r) => r.severity === sev).length})
          </button>
        ))}
      </div>

      {/* Risk Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {filteredRisks.map((risk) => (
          <div key={risk.id} className="glass-card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <span className={`badge ${risk.severity === 'critical' ? 'badge-no' : risk.severity === 'high' ? 'badge-in_progress' : 'badge-yes'}`}>
                    {risk.severity}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Category: {risk.category} • Control Ref: {risk.controlId}
                  </span>
                </div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '4px' }}>{risk.title}</h3>
              </div>
              <div style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Target Closure: <strong style={{ color: '#fff' }}>{risk.dueDate}</strong>
              </div>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '12px',
              padding: '12px',
              background: 'rgba(15, 23, 42, 0.4)',
              borderRadius: 'var(--radius-md)',
              margin: '12px 0',
              fontSize: '0.825rem',
            }}>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.725rem' }}>INHERENT RISK</span>
                <span style={{ color: 'var(--text-primary)' }}>{risk.inherentRisk}</span>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.725rem' }}>EXISTING CONTROLS</span>
                <span style={{ color: 'var(--text-primary)' }}>{risk.existingControls}</span>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.725rem' }}>RESIDUAL RISK</span>
                <span style={{ color: 'var(--text-primary)' }}>{risk.residualRisk}</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', fontSize: '0.85rem' }}>
              <div>
                Mitigation Plan: <strong style={{ color: 'var(--accent-cyan)' }}>{risk.mitigationPlan}</strong>
              </div>
              <div style={{ color: 'var(--text-muted)' }}>
                Owner: <strong style={{ color: 'var(--text-secondary)' }}>{risk.owner}</strong>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* New Risk Modal */}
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
          <div className="glass-card" style={{ width: '540px', maxWidth: '90%' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Log New Compliance Risk Finding</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Risk Title</label>
                <input
                  type="text"
                  className="text-input"
                  style={{ width: '100%' }}
                  placeholder="e.g. Unencrypted data replication to disaster recovery site"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                />
              </div>

              <div className="grid-2">
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Impact (1-5)</label>
                  <select className="select-input" style={{ width: '100%' }} value={newImpact} onChange={(e) => setNewImpact(Number(e.target.value))}>
                    <option value={5}>5 - Severe (Statutory fine, breach)</option>
                    <option value={4}>4 - Major (Regulatory scrutiny)</option>
                    <option value={3}>3 - Moderate (Internal gap)</option>
                    <option value={2}>2 - Minor (Procedural notice)</option>
                    <option value={1}>1 - Insignificant</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Likelihood (1-5)</label>
                  <select className="select-input" style={{ width: '100%' }} value={newLikelihood} onChange={(e) => setNewLikelihood(Number(e.target.value))}>
                    <option value={5}>5 - Almost Certain</option>
                    <option value={4}>4 - Highly Likely</option>
                    <option value={3}>3 - Possible</option>
                    <option value={2}>2 - Unlikely</option>
                    <option value={1}>1 - Rare</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Remediation Plan</label>
                <input
                  type="text"
                  className="text-input"
                  style={{ width: '100%' }}
                  placeholder="e.g. Enable KMS CMK encryption and rotate keys"
                  value={newPlan}
                  onChange={(e) => setNewPlan(e.target.value)}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Risk Owner</label>
                <input
                  type="text"
                  className="text-input"
                  style={{ width: '100%' }}
                  placeholder="e.g. Ramesh Verma (CISO)"
                  value={newOwner}
                  onChange={(e) => setNewOwner(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  if (!newTitle) return;
                  const score = newImpact * newLikelihood;
                  const severity: RiskLevel = score >= 16 ? 'critical' : score >= 10 ? 'high' : score >= 5 ? 'medium' : 'low';
                  onAddRisk({
                    title: newTitle,
                    category: newCategory,
                    controlId: 'CUSTOM',
                    likelihood: newLikelihood,
                    impact: newImpact,
                    severity,
                    inherentRisk: `${severity.toUpperCase()} - Identified operational gap`,
                    residualRisk: 'Under mitigation',
                    existingControls: 'Baseline standard',
                    mitigationPlan: newPlan || 'Implement remediation steps',
                    owner: newOwner || 'Compliance Team',
                    dueDate: '2026-10-31',
                    status: 'open',
                  });
                  setShowModal(false);
                }}
              >
                Save Risk Finding
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
