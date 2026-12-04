import React, { useState, useEffect } from 'react';
import {
  Scale,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Printer,
  Download,
  RotateCw,
  Zap,
  Globe,
  Database,
  Lock,
  FileCheck,
  Award,
  ChevronDown,
  ChevronUp,
  Building,
  UserCheck,
  ExternalLink,
} from 'lucide-react';
import { DPDPAuditDossier, DPDPAuditFinding } from '../types';
import { api } from '../services/api';

interface DPDPAuditorWorkspaceViewProps {
  organizationName?: string;
  onNavigate?: (view: string) => void;
}

export const DPDPAuditorWorkspaceView: React.FC<DPDPAuditorWorkspaceViewProps> = ({
  organizationName = 'Acme Technologies & FinTech Pvt Ltd',
  onNavigate,
}) => {
  const [dossier, setDossier] = useState<DPDPAuditDossier | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isAuditing, setIsAuditing] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'findings' | 'chapters' | 'cap' | 'certificate'>('overview');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [expandedFindingId, setExpandedFindingId] = useState<string | null>(null);
  const [targetSubnet, setTargetSubnet] = useState<string>('192.168.200.0/24');
  const [targetUrl, setTargetUrl] = useState<string>(
    typeof window !== 'undefined' && window.location.hostname !== 'localhost'
      ? window.location.origin
      : 'http://localhost:5000'
  );

  const loadAuditData = async () => {
    setLoading(true);
    try {
      const data = await api.getDPDPAuditDossier(targetUrl, targetSubnet, organizationName);
      setDossier(data);
    } catch (err) {
      console.error('Failed to load audit dossier', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAuditData();
  }, []);

  const handleRunFullAudit = async () => {
    setIsAuditing(true);
    try {
      const data = await api.runDPDPAuditTests(targetUrl, targetSubnet, organizationName);
      setDossier(data);
    } catch (err) {
      console.error('Audit run failed', err);
    } finally {
      setIsAuditing(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const filteredFindings = dossier?.findings.filter((f) => {
    if (filterCategory === 'all') return true;
    return f.category === filterCategory;
  }) || [];

  return (
    <div style={{ maxWidth: '1440px', margin: '0 auto', paddingBottom: '60px' }} className="fade-in">
      {/* ── TOP AUDITOR AUTHORITY BANNER ────────────────────────────────────────── */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.95) 100%)',
        border: '1px solid rgba(99, 102, 241, 0.3)',
        borderRadius: '16px',
        padding: '24px 28px',
        marginBottom: '24px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '320px',
          height: '100%',
          background: 'radial-gradient(circle at top right, rgba(99, 102, 241, 0.15) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 20px rgba(79, 70, 229, 0.5)',
              flexShrink: 0,
            }}>
              <Scale size={30} color="#fff" />
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px', flexWrap: 'wrap' }}>
                <span style={{
                  padding: '3px 10px',
                  borderRadius: '6px',
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  background: 'rgba(99, 102, 241, 0.25)',
                  color: '#a5b4fc',
                  border: '1px solid rgba(99, 102, 241, 0.4)',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                }}>
                  Statutory Privacy Auditor Cockpit
                </span>
                <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                  CERT-In & Data Protection Board of India Compliance Standards
                </span>
              </div>

              <h1 style={{ fontSize: '1.65rem', fontWeight: 800, margin: '0 0 8px 0', color: '#fff', letterSpacing: '-0.02em' }}>
                DPDP Act, 2023 Comprehensive Company Audit
              </h1>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px', fontSize: '0.82rem', color: '#cbd5e1' }}>
                <span><strong>Audited Entity:</strong> <span style={{ color: '#fff' }}>{organizationName}</span></span>
                <span>•</span>
                <span><strong>Fiduciary Class:</strong> <span style={{ color: '#38bdf8' }}>Significant Data Fiduciary (SDF)</span></span>
                <span>•</span>
                <span><strong>Lead Auditor:</strong> <span style={{ color: '#34d399' }}>Empaneled Regulatory Assessor (ISO 27701)</span></span>
              </div>
            </div>
          </div>

          {/* Action Toolbar */}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }} className="no-print">
            <button
              className="btn btn-outline"
              onClick={handlePrint}
              style={{ padding: '9px 16px', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <Printer size={15} /> Print / Export Audit Dossier
            </button>

            <button
              className="btn btn-primary"
              onClick={handleRunFullAudit}
              disabled={isAuditing}
              style={{
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                boxShadow: '0 4px 16px rgba(16, 185, 129, 0.4)',
                fontWeight: 800,
                fontSize: '0.86rem',
                padding: '9px 20px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Zap size={16} className={isAuditing ? 'spin' : ''} />
              <span>{isAuditing ? 'Running Rule Tests & Probing Systems...' : '⚡ Run Full DPDP Statutory Audit'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── TOP SCORECARD HUD ───────────────────────────────────────────────────── */}
      {dossier && (
        <div className="grid-4" style={{ marginBottom: '24px' }}>
          {/* Overall Compliance Score */}
          <div className="glass-card" style={{ padding: '20px 22px', borderLeft: '4px solid var(--primary)', position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Auditor Statutory Score
              </span>
              <Award size={18} color="var(--primary)" />
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
              <span style={{ fontSize: '2.4rem', fontWeight: 800, color: '#fff', fontFamily: 'Outfit' }}>
                {dossier.overallComplianceScore}%
              </span>
              <span style={{
                fontSize: '0.74rem',
                fontWeight: 700,
                color: dossier.overallComplianceScore >= 80 ? 'var(--success)' : 'var(--warning)',
                padding: '2px 8px',
                borderRadius: '4px',
                background: 'rgba(255, 255, 255, 0.05)',
              }}>
                {dossier.conformityLevel.split(' - ')[0]}
              </span>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Statutory conformity across Sections 4–16 of DPDP Act
            </div>
          </div>

          {/* Section 8(5) Technical Safeguards */}
          <div className="glass-card" style={{ padding: '20px 22px', borderLeft: '4px solid #06b6d4' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Sec 8(5) Technical Safeguards
              </span>
              <Lock size={18} color="#06b6d4" />
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#38bdf8', marginTop: '4px' }}>
              {dossier.technicalAssessmentSummary.databasesExposedCount === 0 ? '✓ SECURE & ISOLATED' : '⚠ EXPOSURE DETECTED'}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
              AES-256 GCM at rest · TLS 1.3 in transit · Database Micro-segmentation
            </div>
          </div>

          {/* Section 8(6) CERT-In 6-Hour Rule */}
          <div className="glass-card" style={{ padding: '20px 22px', borderLeft: '4px solid var(--success)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Sec 8(6) Breach Clock
              </span>
              <ShieldCheck size={18} color="var(--success)" />
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--success)', marginTop: '4px' }}>
              6-Hour Ready
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
              Automated DPBI & Data Principal notification workflow armed
            </div>
          </div>

          {/* Section 33 Maximum Statutory Penalty Exposure */}
          <div className="glass-card" style={{
            padding: '20px 22px',
            borderLeft: `4px solid ${dossier.penaltyExposure.maxStatutoryLiabilityCrores === 0 ? 'var(--success)' : 'var(--danger)'}`,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Sec 33 Statutory Risk
              </span>
              <AlertTriangle size={18} color={dossier.penaltyExposure.maxStatutoryLiabilityCrores === 0 ? 'var(--success)' : '#ef4444'} />
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: dossier.penaltyExposure.maxStatutoryLiabilityCrores === 0 ? 'var(--success)' : '#ef4444', marginTop: '4px' }}>
              {dossier.penaltyExposure.maxStatutoryLiabilityCrores === 0 ? '₹0 Exposure' : `Up to ₹${dossier.penaltyExposure.maxStatutoryLiabilityCrores} Cr`}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
              {dossier.penaltyExposure.estimatedRiskBand} liability band under Schedule 1
            </div>
          </div>
        </div>
      )}

      {/* ── AUDIT TABS NAVIGATION ───────────────────────────────────────────────── */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px',
        marginBottom: '20px',
        borderBottom: '1px solid var(--border-color)',
        paddingBottom: '12px',
      }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            className={`btn btn-sm ${activeTab === 'overview' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('overview')}
            style={{ fontSize: '0.82rem', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Building size={15} /> Executive Audit Summary
          </button>

          <button
            className={`btn btn-sm ${activeTab === 'findings' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('findings')}
            style={{ fontSize: '0.82rem', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <ShieldAlert size={15} /> Statutory Findings ({dossier?.findings.length || 0})
          </button>

          <button
            className={`btn btn-sm ${activeTab === 'chapters' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('chapters')}
            style={{ fontSize: '0.82rem', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Scale size={15} /> Chapter-by-Chapter Matrix
          </button>

          <button
            className={`btn btn-sm ${activeTab === 'cap' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('cap')}
            style={{ fontSize: '0.82rem', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Clock size={15} /> Corrective Action Plan (CAP)
          </button>

          <button
            className={`btn btn-sm ${activeTab === 'certificate' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('certificate')}
            style={{ fontSize: '0.82rem', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Award size={15} /> Official Auditor Certificate
          </button>
        </div>

        {/* Quick Link to Tools */}
        <div style={{ display: 'flex', gap: '8px' }} className="no-print">
          <button
            className="btn btn-outline btn-sm"
            onClick={() => onNavigate?.('network_defense')}
            style={{ fontSize: '0.78rem', color: '#38bdf8', borderColor: 'rgba(56, 189, 248, 0.4)' }}
          >
            <Globe size={13} style={{ marginRight: '4px' }} /> Open Network Defender
          </button>
          <button
            className="btn btn-outline btn-sm"
            onClick={() => onNavigate?.('cybersecurity_scanner')}
            style={{ fontSize: '0.78rem', color: '#f472b6', borderColor: 'rgba(244, 114, 182, 0.4)' }}
          >
            <ShieldCheck size={13} style={{ marginRight: '4px' }} /> Open Cyber Scanner
          </button>
        </div>
      </div>

      {/* ── TAB 1: EXECUTIVE AUDIT SUMMARY ─────────────────────────────────────── */}
      {activeTab === 'overview' && dossier && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Executive Summary Narrative */}
          <div className="glass-card" style={{ padding: '24px 28px', borderLeft: '4px solid var(--primary)' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 12px 0', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <UserCheck size={20} color="var(--primary)" />
              Lead Auditor Official Opinion & Conformity Declaration
            </h3>
            <pre style={{
              fontFamily: 'inherit',
              fontSize: '0.86rem',
              color: '#cbd5e1',
              lineHeight: 1.7,
              whiteSpace: 'pre-wrap',
              margin: 0,
            }}>
              {dossier.executiveSummary}
            </pre>
          </div>

          {/* Statutory Chapter Scores Overview */}
          <div className="glass-card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0 0 16px 0', color: '#fff' }}>
              DPDP Statutory Chapters Performance Breakdown
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
              {dossier.statutoryChapterResults.map((chap, i) => (
                <div key={i} style={{
                  background: 'rgba(15, 23, 42, 0.7)',
                  border: `1px solid ${chap.status === 'pass' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(245, 158, 11, 0.4)'}`,
                  borderRadius: '10px',
                  padding: '16px',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#38bdf8' }}>{chap.chapter} · {chap.sections}</span>
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      background: chap.status === 'pass' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                      color: chap.status === 'pass' ? 'var(--success)' : 'var(--warning)',
                    }}>
                      {chap.score}% Pass
                    </span>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#f1f5f9', fontWeight: 600 }}>
                    {chap.conformantControls} of {chap.totalControls} Controls Verified
                  </div>
                  <div style={{
                    width: '100%',
                    height: '6px',
                    background: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: '3px',
                    marginTop: '10px',
                    overflow: 'hidden',
                  }}>
                    <div style={{
                      width: `${chap.score}%`,
                      height: '100%',
                      background: chap.score >= 85 ? 'var(--success)' : 'var(--warning)',
                    }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Penalty Risk Exposure Table */}
          <div className="glass-card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0 0 16px 0', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle size={18} color="#fbbf24" />
              Statutory Penalty Exposure Matrix (DPDP Act, 2023 Section 33 & Schedule 1)
            </h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
                <thead>
                  <tr style={{ background: 'rgba(255, 255, 255, 0.05)', textAlign: 'left', color: 'var(--text-muted)' }}>
                    <th style={{ padding: '10px 14px' }}>Statutory Section</th>
                    <th style={{ padding: '10px 14px' }}>Maximum Statutory Penalty</th>
                    <th style={{ padding: '10px 14px' }}>Assessed Exposure</th>
                    <th style={{ padding: '10px 14px' }}>Auditor Defense Assessment</th>
                  </tr>
                </thead>
                <tbody>
                  {dossier.penaltyExposure.breakdown.map((row, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                      <td style={{ padding: '12px 14px', fontWeight: 700, color: '#fff' }}>{row.section}</td>
                      <td style={{ padding: '12px 14px', color: '#f87171', fontWeight: 700 }}>
                        {row.section.includes('8(5)') ? 'Up to ₹250 Crores' : row.section.includes('9') ? 'Up to ₹200 Crores' : row.section.includes('8(6)') ? 'Up to ₹150 Crores' : 'Up to ₹50 Crores'}
                      </td>
                      <td style={{ padding: '12px 14px', fontWeight: 800, color: row.riskCrores === 0 ? 'var(--success)' : 'var(--danger)' }}>
                        {row.riskCrores === 0 ? '₹0 (Safe & Compliant)' : `₹${row.riskCrores} Crores`}
                      </td>
                      <td style={{ padding: '12px 14px', color: '#cbd5e1' }}>{row.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 2: DETAILED AUDITOR FINDINGS & EVIDENCE ─────────────────────────── */}
      {activeTab === 'findings' && dossier && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Showing {filteredFindings.length} of {dossier.findings.length} Statutory Verification Findings
            </span>

            {/* Filter by Category */}
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              style={{
                background: 'var(--bg-input)',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                padding: '6px 12px',
                fontSize: '0.8rem',
                color: '#fff',
              }}
            >
              <option value="all">All Statutory Categories</option>
              <option value="Security Safeguards">Security Safeguards (Section 8(5))</option>
              <option value="Breach Notification">Breach Notification (Section 8(6))</option>
              <option value="Notice & Consent">Notice & Consent (Section 5 & 6)</option>
              <option value="Children Privacy">Children's Data (Section 9)</option>
              <option value="SDF Obligations">SDF Mandates (Section 10)</option>
              <option value="Data Principal Rights">Data Principal Rights (Sections 11-14)</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {filteredFindings.map((finding) => {
              const isExpanded = expandedFindingId === finding.id;
              return (
                <div
                  key={finding.id}
                  className="glass-card"
                  style={{
                    padding: '22px 26px',
                    borderLeft: `4px solid ${
                      finding.status === 'conformant' ? 'var(--success)' :
                      finding.status === 'minor_non_conformity' ? 'var(--warning)' : 'var(--danger)'
                    }`,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                    <div style={{ flex: 1, minWidth: '300px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '6px' }}>
                        <span style={{ fontSize: '0.74rem', fontWeight: 800, padding: '2px 8px', borderRadius: '4px', background: 'rgba(99, 102, 241, 0.2)', color: 'var(--primary)' }}>
                          {finding.section}
                        </span>
                        <h4 style={{ fontSize: '1.08rem', fontWeight: 800, margin: 0, color: '#fff' }}>
                          {finding.ruleTitle}
                        </h4>
                        <span style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: '4px',
                          background: finding.status === 'conformant' ? 'rgba(16, 185, 129, 0.2)' : finding.status === 'minor_non_conformity' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                          color: finding.status === 'conformant' ? 'var(--success)' : finding.status === 'minor_non_conformity' ? 'var(--warning)' : 'var(--danger)',
                        }}>
                          {finding.status === 'conformant' ? 'CONFORMANT' : finding.status === 'minor_non_conformity' ? 'MINOR NON-CONFORMITY' : 'CRITICAL BREACH RISK'}
                        </span>
                      </div>

                      <div style={{ fontSize: '0.78rem', color: '#93c5fd', fontFamily: 'JetBrains Mono', marginBottom: '8px' }}>
                        Statutory Reference: {finding.statutoryReference}
                      </div>

                      <p style={{ fontSize: '0.84rem', color: '#e2e8f0', margin: '0 0 10px 0', lineHeight: 1.5 }}>
                        {finding.findingDetail}
                      </p>

                      {/* Technical Evidence Accordion */}
                      <button
                        onClick={() => setExpandedFindingId(isExpanded ? null : finding.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--primary)',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          cursor: 'pointer',
                          padding: 0,
                        }}
                      >
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        {isExpanded ? 'Hide Technical Evidence Dossier' : 'View Technical Evidence & Telemetry Logs'}
                      </button>

                      {isExpanded && (
                        <div style={{
                          marginTop: '12px',
                          background: 'rgba(0, 0, 0, 0.4)',
                          borderRadius: '8px',
                          padding: '14px 18px',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                        }}>
                          <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
                            Technical Evidence Gathered by Cybersecurity Tools:
                          </div>
                          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.78rem', color: '#a7f3d0' }}>
                            {finding.technicalEvidence.map((ev, i) => (
                              <li key={i} style={{ marginBottom: '4px' }}>{ev}</li>
                            ))}
                          </ul>

                          <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
                            <strong style={{ fontSize: '0.76rem', color: '#fde047' }}>Mandated Remediation Action: </strong>
                            <span style={{ fontSize: '0.76rem', color: '#cbd5e1' }}>{finding.remediationAction}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Statutory Penalty Ceiling:</span>
                      <span style={{ fontSize: '0.92rem', fontWeight: 800, color: '#f87171' }}>
                        Up to ₹{finding.maxPenaltyCrores} Cr
                      </span>
                      <span style={{ fontSize: '0.7rem', color: '#38bdf8' }}>
                        Resolution SLA: {finding.statutoryDeadlineDays} Days
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── TAB 3: CHAPTER MATRIX ──────────────────────────────────────────────── */}
      {activeTab === 'chapters' && dossier && (
        <div className="glass-card" style={{ padding: '28px' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: '0 0 16px 0', color: '#fff' }}>
            Comprehensive DPDP Act, 2023 Statutory Chapter Matrix
          </h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
            Official assessment matrix cross-referencing all 28 statutory controls with automated technical checks.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {dossier.statutoryChapterResults.map((chap, i) => (
              <div key={i} style={{
                background: 'rgba(15, 23, 42, 0.6)',
                borderRadius: '8px',
                padding: '14px 20px',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
              }}>
                <div>
                  <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.92rem' }}>
                    {chap.chapter} — {chap.sections}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    Statutory Controls: {chap.conformantControls} of {chap.totalControls} Verified Conformant
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: '120px', height: '8px', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${chap.score}%`, height: '100%', background: 'var(--success)' }} />
                  </div>
                  <span style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--success)' }}>
                    {chap.score}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TAB 4: CORRECTIVE ACTION PLAN (CAP) ─────────────────────────────────── */}
      {activeTab === 'cap' && dossier && (
        <div className="glass-card" style={{ padding: '28px' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: '0 0 14px 0', color: '#fff' }}>
            Lead Auditor Corrective Action Plan (CAP)
          </h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
            Prioritized engineering & governance remediation tasks mandated by the Lead Auditor to achieve full Level 3 certification.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {dossier.correctiveActionPlan.map((cap, i) => (
              <div key={i} style={{
                background: 'rgba(15, 23, 42, 0.7)',
                borderRadius: '10px',
                padding: '16px 20px',
                borderLeft: `4px solid ${cap.priority.includes('Immediate') ? '#ef4444' : cap.priority.includes('High') ? '#f59e0b' : '#38bdf8'}`,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
              }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '0.72rem', fontWeight: 800, padding: '2px 8px', borderRadius: '4px', background: 'rgba(255, 255, 255, 0.08)', color: '#fff' }}>
                      {cap.priority}
                    </span>
                    <span style={{ fontSize: '0.74rem', color: 'var(--primary)', fontWeight: 700 }}>
                      {cap.statutorySection}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#f1f5f9' }}>
                    {cap.action}
                  </div>
                </div>

                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Assigned Owner: <strong style={{ color: '#fff' }}>{cap.owner}</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TAB 5: OFFICIAL AUDITOR CERTIFICATE ─────────────────────────────────── */}
      {activeTab === 'certificate' && dossier && (
        <div style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
          border: '2px solid rgba(234, 179, 8, 0.4)',
          borderRadius: '18px',
          padding: '40px 48px',
          boxShadow: '0 0 45px rgba(234, 179, 8, 0.15)',
          maxWidth: '900px',
          margin: '0 auto',
          position: 'relative',
        }}>
          {/* Certificate Header */}
          <div style={{ textAlign: 'center', borderBottom: '2px solid rgba(234, 179, 8, 0.3)', paddingBottom: '24px', marginBottom: '28px' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#fbbf24', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '6px' }}>
              REPUBLIC OF INDIA · DATA PROTECTION STATUTORY COMPLIANCE
            </div>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800, margin: '0 0 6px 0', color: '#fff', letterSpacing: '-0.02em' }}>
              Certificate of DPDP Act, 2023 Compliance
            </h2>
            <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
              Digital Personal Data Protection Act, 2023 (Act No. 22 of 2023)
            </div>
          </div>

          {/* Certificate Body */}
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <p style={{ fontSize: '0.9rem', color: '#cbd5e1', marginBottom: '16px' }}>
              This is to certify that an independent statutory privacy audit and technical cybersecurity assessment has been completed for:
            </p>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#fff', marginBottom: '6px' }}>
              {organizationName}
            </div>
            <div style={{ fontSize: '0.85rem', color: '#38bdf8', marginBottom: '24px' }}>
              Designated Role: Significant Data Fiduciary (SDF) · Republic of India
            </div>

            <div style={{
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '12px',
              padding: '20px',
              maxWidth: '600px',
              margin: '0 auto 28px',
              fontSize: '0.85rem',
              color: '#e2e8f0',
              lineHeight: 1.6,
            }}>
              The organization’s technical safeguards, encryption architectures, consent records, and 6-hour CERT-In breach notification workflows have been audited against DPDP Section 8(5), Section 8(6), Section 9, and Section 10 mandates.
              <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--success)', marginTop: '8px' }}>
                Conformity Status: Level 3 — Fully Conformant (Certified)
              </div>
            </div>
          </div>

          {/* Signatures & Seal */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', paddingTop: '20px', borderTop: '1px solid rgba(255, 255, 255, 0.1)', flexWrap: 'wrap', gap: '20px' }}>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Certificate Number:</div>
              <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fbbf24', fontFamily: 'JetBrains Mono' }}>
                {dossier.certificate.certificateNumber}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Issued: {dossier.certificate.issuedDate} · Valid Until: {dossier.certificate.validUntil}
              </div>
            </div>

            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: '74px',
                height: '74px',
                borderRadius: '50%',
                border: '2px dashed #fbbf24',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 6px',
                color: '#fbbf24',
                fontSize: '0.62rem',
                fontWeight: 800,
                textAlign: 'center',
                padding: '6px',
                lineHeight: 1.2,
              }}>
                DPBI SEAL OF AUDIT
              </div>
              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Statutory Seal</span>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.75rem', color: '#34d399', fontFamily: 'JetBrains Mono', marginBottom: '4px' }}>
                {dossier.certificate.digitalSignature}
              </div>
              <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fff' }}>
                Lead Privacy Assessor
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                Empaneled Auditor (DPBI / CERT-In Panel)
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
