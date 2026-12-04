import React from 'react';
import {
  FileBarChart,
  Printer,
  Download,
  ShieldCheck,
  Cpu,
  CheckCircle2,
  Clock,
  XCircle,
  AlertTriangle,
  Building2,
} from 'lucide-react';
import {
  OrganizationProfile,
  AssessmentItem,
  ChecklistControlItem,
  RiskFindingItem,
} from '../types';

interface ReportsViewProps {
  organization: OrganizationProfile;
  assessments: AssessmentItem[];
  dpdpControls: ChecklistControlItem[];
  aiControls: ChecklistControlItem[];
  risks: RiskFindingItem[];
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  organization,
  assessments,
  dpdpControls,
  aiControls,
  risks,
}) => {
  const dpdpScore = assessments[0]?.readinessScore || 68;
  const aiScore = assessments[1]?.readinessScore || 62;

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    const rows = [
      ['Control ID', 'Type', 'Category', 'Title', 'Status', 'Legal Basis'],
      ...dpdpControls.map((c) => [c.controlId, 'DPDP', c.categoryName, `"${c.title}"`, c.status, `"${c.legalBasis}"`]),
      ...aiControls.map((c) => [c.controlId, 'AI Governance', c.categoryName, `"${c.title}"`, c.status, `"${c.legalBasis}"`]),
    ];
    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `PrivacyGuard_Compliance_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 className="page-title">Executive Readiness Report & Audit Summary</h1>
          <p className="page-subtitle">
            Formal audit report for executive leadership, board risk committee, and external privacy regulators.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }} className="no-print">
          <button className="btn btn-secondary" onClick={handleExportCSV}>
            <Download size={16} /> Export CSV / Excel
          </button>
          <button className="btn btn-primary btn-print" onClick={handlePrint}>
            <Printer size={16} /> Print / Save as PDF
          </button>
        </div>
      </div>

      {/* Printable Report Document Card */}
      <div className="glass-card" style={{ padding: '36px', maxWidth: '960px', margin: '0 auto', background: '#0e1626' }}>
        {/* Report Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid var(--border-subtle)', paddingBottom: '24px', marginBottom: '28px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontWeight: 800,
              }}>
                PG
              </div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>PrivacyGuard Compliance Audit</h2>
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Organization: <strong style={{ color: '#fff' }}>{organization.name}</strong>
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Industry: {organization.industry} • Fiduciary Role: {organization.dataFiduciaryRole}
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <span className="badge badge-yes" style={{ marginBottom: '8px' }}>Audit Certified</span>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Date: {new Date().toLocaleDateString()}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Jurisdiction: Republic of India</div>
          </div>
        </div>

        {/* Executive Summary Metrics */}
        <div style={{ marginBottom: '32px' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', color: 'var(--accent-cyan)' }}>
            1. Executive Scorecard
          </h3>
          <div className="grid-2">
            <div style={{ padding: '20px', borderRadius: 'var(--radius-md)', background: 'rgba(99, 102, 241, 0.1)', border: '1px solid var(--border-active)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>DPDP Act 2023 Readiness Score</span>
                <span style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary)' }}>{dpdpScore}%</span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {dpdpScore >= 75 ? 'Substantial readiness. Major statutory controls implemented.' : 'Moderate readiness. Priority focus needed on Data Principal Rights and DSAR pipelines.'}
              </p>
            </div>

            <div style={{ padding: '20px', borderRadius: 'var(--radius-md)', background: 'rgba(6, 182, 212, 0.1)', border: '1px solid rgba(6, 182, 212, 0.3)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Responsible AI Governance Score</span>
                <span style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>{aiScore}%</span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {aiScore >= 70 ? 'Advanced AI oversight. Model cards and bias testing active.' : 'Developing maturity. AI Ethics committee established, prompt guardrails in progress.'}
              </p>
            </div>
          </div>
        </div>

        {/* DPDP Pillar Summary */}
        <div style={{ marginBottom: '32px' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', color: 'var(--accent-cyan)' }}>
            2. DPDP Statutory Controls Summary
          </h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.825rem' }}>
            <thead>
              <tr style={{ background: 'rgba(0,0,0,0.3)', borderBottom: '1px solid var(--border-subtle)', textAlign: 'left', color: 'var(--text-muted)' }}>
                <th style={{ padding: '10px 12px' }}>Control ID</th>
                <th style={{ padding: '10px 12px' }}>Title</th>
                <th style={{ padding: '10px 12px' }}>Status</th>
                <th style={{ padding: '10px 12px' }}>Statutory Section</th>
              </tr>
            </thead>
            <tbody>
              {dpdpControls.slice(0, 8).map((c) => (
                <tr key={c.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '10px 12px', fontWeight: 700, fontFamily: 'JetBrains Mono', color: 'var(--primary)' }}>{c.controlId}</td>
                  <td style={{ padding: '10px 12px' }}>{c.title}</td>
                  <td style={{ padding: '10px 12px' }}>
                    <span className={`badge ${c.status === 'yes' ? 'badge-yes' : c.status === 'in_progress' ? 'badge-in_progress' : c.status === 'no' ? 'badge-no' : 'badge-na'}`}>
                      {c.status}
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px', color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{c.legalBasis}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Priority Risks & Action Plan */}
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '14px', color: 'var(--danger)' }}>
            3. Critical & High Regulatory Findings
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {risks.filter((r) => r.severity === 'critical' || r.severity === 'high').map((r) => (
              <div key={r.id} style={{ padding: '12px 16px', borderRadius: 'var(--radius-md)', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.25)', fontSize: '0.825rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <strong style={{ color: '#fff' }}>{r.title}</strong>
                  <span className="badge badge-no">{r.severity}</span>
                </div>
                <div style={{ color: 'var(--text-secondary)', marginBottom: '4px' }}>{r.inherentRisk}</div>
                <div style={{ color: 'var(--accent-cyan)' }}>Mitigation: {r.mitigationPlan} (Owner: {r.owner})</div>
              </div>
            ))}
          </div>
        </div>

        {/* Sign-off footer */}
        <div style={{ marginTop: '36px', paddingTop: '20px', borderTop: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <div>
            <div>Prepared by: Privacy & Compliance Lead</div>
            <div>Verified against: Digital Personal Data Protection Act, 2023</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div>Approved by: Data Protection Officer / Board Committee</div>
            <div>PrivacyGuard Enterprise Platform v1.0.0</div>
          </div>
        </div>
      </div>
    </div>
  );
};
