import React from 'react';
import {
  ShieldCheck,
  Cpu,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  TrendingUp,
  FileCheck2,
  FileText,
  Sparkles,
  ChevronRight,
  Zap,
} from 'lucide-react';
import { AssessmentItem, ChecklistControlItem, RiskFindingItem, RemediationTaskItem } from '../types';

interface DashboardViewProps {
  assessments: AssessmentItem[];
  dpdpControls: ChecklistControlItem[];
  aiControls: ChecklistControlItem[];
  risks: RiskFindingItem[];
  tasks: RemediationTaskItem[];
  onNavigate: (view: string) => void;
  onOpenScanner?: (type: 'dpdp' | 'ai_governance' | 'both') => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  assessments,
  dpdpControls,
  aiControls,
  risks,
  tasks,
  onNavigate,
  onOpenScanner,
}) => {
  const dpdpScore = assessments[0]?.readinessScore || 68;
  const aiScore = assessments[1]?.readinessScore || 62;

  const dpdpImplemented = dpdpControls.filter((c) => c.status === 'yes').length;
  const dpdpInProgress = dpdpControls.filter((c) => c.status === 'in_progress').length;
  const dpdpGaps = dpdpControls.filter((c) => c.status === 'no').length;

  const aiImplemented = aiControls.filter((c) => c.status === 'yes').length;
  const aiInProgress = aiControls.filter((c) => c.status === 'in_progress').length;
  const aiGaps = aiControls.filter((c) => c.status === 'no').length;

  const highCriticalRisks = risks.filter((r) => r.severity === 'critical' || r.severity === 'high');
  const pendingTasks = tasks.filter((t) => t.status !== 'done');

  // Categories calculation for DPDP
  const dpdpCategories = [
    { name: 'Data Fiduciary Governance', score: 80, controls: 8 },
    { name: 'Notice & Consent Management', score: 85, controls: 7 },
    { name: 'Data Principal Rights', score: 55, controls: 6 },
    { name: 'Security Safeguards & Breach (CERT-In)', score: 90, controls: 8 },
    { name: "Children's Data Protections", score: 100, controls: 3 },
    { name: 'Cross-Border Data Transfers', score: 75, controls: 4 },
  ];

  return (
    <div className="fade-in">
      {/* Page Title & Summary */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h1 className="page-title">Executive Readiness Dashboard</h1>
          <p className="page-subtitle">
            Real-time compliance status under the Digital Personal Data Protection Act, 2023 & Responsible AI Governance Framework.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            className="btn btn-primary"
            onClick={() => onOpenScanner?.('both')}
            style={{
              background: 'linear-gradient(135deg, var(--primary) 0%, #4338ca 100%)',
              boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)',
              fontWeight: 700,
            }}
          >
            <Zap size={16} />
            ⚡ Run Compliance & Gap Scan
          </button>
          <button className="btn btn-secondary" onClick={() => onNavigate('reports')}>
            <FileText size={16} />
            Export Report
          </button>
          <button className="btn btn-outline" onClick={() => onNavigate('ai_assistant')}>
            <Sparkles size={16} />
            AI Advisor
          </button>
        </div>
      </div>

      {/* Hero Dual Gauges Grid */}
      <div className="grid-2" style={{ marginBottom: '24px' }}>
        {/* DPDP Readiness Card */}
        <div className="glass-card" style={{ position: 'relative', overflow: 'hidden' }}>
          <div style={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: '180px',
            height: '180px',
            background: 'radial-gradient(circle, rgba(99, 102, 241, 0.25) 0%, transparent 70%)',
            pointerEvents: 'none',
          }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: 'var(--primary-light)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <ShieldCheck size={22} color="var(--primary)" />
              </div>
              <div>
                <h3 style={{ fontSize: '1.15rem' }}>DPDP Act 2023 Readiness</h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Statutory Compliance Metric</span>
              </div>
            </div>
            <span className="badge badge-primary">Audited 2026</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '28px', margin: '24px 0 16px' }}>
            <div style={{
              width: '100px',
              height: '100px',
              borderRadius: '50%',
              background: `conic-gradient(var(--primary) ${dpdpScore * 3.6}deg, rgba(255,255,255,0.08) 0deg)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 20px rgba(99, 102, 241, 0.3)',
            }}>
              <div style={{
                width: '78px',
                height: '78px',
                borderRadius: '50%',
                background: 'var(--bg-secondary)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fff' }}>{dpdpScore}%</span>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>READY</span>
              </div>
            </div>

            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Implemented Controls:</span>
                <span style={{ fontWeight: 700, color: 'var(--success)' }}>{dpdpImplemented}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>In Progress:</span>
                <span style={{ fontWeight: 700, color: 'var(--warning)' }}>{dpdpInProgress}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Identified Gaps:</span>
                <span style={{ fontWeight: 700, color: 'var(--danger)' }}>{dpdpGaps}</span>
              </div>
            </div>
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: '16px',
            borderTop: '1px solid var(--border-subtle)',
          }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Target: Full Compliance by Q3 2026
            </span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => onOpenScanner?.('dpdp')}
              >
                <Zap size={13} /> Scan DPDP
              </button>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => onNavigate('dpdp_checklist')}
              >
                Review Controls <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* AI Governance Readiness Card */}
        <div className="glass-card" style={{ position: 'relative', overflow: 'hidden' }}>
          <div style={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: '180px',
            height: '180px',
            background: 'radial-gradient(circle, rgba(6, 182, 212, 0.25) 0%, transparent 70%)',
            pointerEvents: 'none',
          }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: 'var(--accent-cyan-light)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <Cpu size={22} color="var(--accent-cyan)" />
              </div>
              <div>
                <h3 style={{ fontSize: '1.15rem' }}>AI Governance Maturity</h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Responsible AI Framework</span>
              </div>
            </div>
            <span className="badge badge-cyan">ISO 42001 / NITI</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '28px', margin: '24px 0 16px' }}>
            <div style={{
              width: '100px',
              height: '100px',
              borderRadius: '50%',
              background: `conic-gradient(var(--accent-cyan) ${aiScore * 3.6}deg, rgba(255,255,255,0.08) 0deg)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 20px rgba(6, 182, 212, 0.3)',
            }}>
              <div style={{
                width: '78px',
                height: '78px',
                borderRadius: '50%',
                background: 'var(--bg-secondary)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fff' }}>{aiScore}%</span>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>MATURE</span>
              </div>
            </div>

            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Implemented Guardrails:</span>
                <span style={{ fontWeight: 700, color: 'var(--success)' }}>{aiImplemented}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>In Calibration:</span>
                <span style={{ fontWeight: 700, color: 'var(--warning)' }}>{aiInProgress}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Missing Controls:</span>
                <span style={{ fontWeight: 700, color: 'var(--danger)' }}>{aiGaps}</span>
              </div>
            </div>
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: '16px',
            borderTop: '1px solid var(--border-subtle)',
          }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Focus: Prompt Injection & Bias Audits
            </span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => onOpenScanner?.('ai_governance')}
              >
                <Zap size={13} /> Scan AI
              </button>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => onNavigate('ai_checklist')}
              >
                Review AI Controls <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Category Progress & Key Risk Items Grid */}
      <div className="grid-2" style={{ marginBottom: '24px' }}>
        {/* Category Breakdown */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>DPDP Statutory Pillar Performance</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {dpdpCategories.map((cat, idx) => (
              <div key={idx}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '4px' }}>
                  <span style={{ fontWeight: 500 }}>{cat.name}</span>
                  <span style={{ fontWeight: 700, color: cat.score >= 80 ? 'var(--success)' : cat.score >= 60 ? 'var(--warning)' : 'var(--danger)' }}>
                    {cat.score}%
                  </span>
                </div>
                <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{
                    width: `${cat.score}%`,
                    height: '100%',
                    background: cat.score >= 80
                      ? 'linear-gradient(90deg, #10b981, #059669)'
                      : cat.score >= 60
                      ? 'linear-gradient(90deg, #f59e0b, #d97706)'
                      : 'linear-gradient(90deg, #ef4444, #b91c1c)',
                    borderRadius: '4px',
                    transition: 'width 0.4s ease',
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Critical & High Risks */}
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.1rem' }}>Top Priority Risk Findings</h3>
            <span className="badge badge-no">{highCriticalRisks.length} High / Critical</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {highCriticalRisks.slice(0, 3).map((risk) => (
              <div
                key={risk.id}
                style={{
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                }}
                onClick={() => onNavigate('risks')}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span className={`badge ${risk.severity === 'critical' ? 'badge-no' : 'badge-in_progress'}`}>
                      {risk.severity}
                    </span>
                    <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{risk.title}</span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Owner: {risk.owner} • Due: {risk.dueDate}
                  </div>
                </div>
                <ChevronRight size={16} color="var(--text-muted)" />
              </div>
            ))}
          </div>

          <div style={{ marginTop: '16px', textAlign: 'center' }}>
            <button className="btn btn-secondary btn-sm" style={{ width: '100%' }} onClick={() => onNavigate('risks')}>
              Open Full Risk Register & Heatmap
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
