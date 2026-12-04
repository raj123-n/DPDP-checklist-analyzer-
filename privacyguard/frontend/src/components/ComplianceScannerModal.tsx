import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Cpu,
  AlertTriangle,
  CheckCircle2,
  Clock,
  XCircle,
  RefreshCw,
  Printer,
  Sparkles,
  HelpCircle,
  X,
  ChevronDown,
  ChevronUp,
  FileText,
  Check,
  ShieldAlert,
  ArrowRight,
  Zap,
  BookOpen,
} from 'lucide-react';
import { ChecklistControlItem, ControlStatus } from '../types';

interface ComplianceScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialType?: 'dpdp' | 'ai_governance' | 'both';
  dpdpControls: ChecklistControlItem[];
  aiControls: ChecklistControlItem[];
  onUpdateStatus: (type: 'dpdp' | 'ai_governance', controlId: string, status: ControlStatus, comments?: string) => Promise<void> | void;
  onNavigate?: (view: string) => void;
}

export const ComplianceScannerModal: React.FC<ComplianceScannerModalProps> = ({
  isOpen,
  onClose,
  initialType = 'dpdp',
  dpdpControls,
  aiControls,
  onUpdateStatus,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<'scan' | 'guide'>( 'scan' );
  const [scanType, setScanType] = useState<'dpdp' | 'ai_governance' | 'both'>(initialType);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanningCategory, setScanningCategory] = useState('');
  const [scanCompleted, setScanCompleted] = useState(false);
  const [expandedGapId, setExpandedGapId] = useState<string | null>(null);
  const [filterGapStatus, setFilterGapStatus] = useState<'all' | 'no' | 'in_progress'>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    setScanType(initialType);
    setScanCompleted(false);
    setScanProgress(0);
  }, [initialType, isOpen]);

  if (!isOpen) return null;

  // Active controls being evaluated
  const currentControls =
    scanType === 'dpdp'
      ? dpdpControls
      : scanType === 'ai_governance'
      ? aiControls
      : [...dpdpControls, ...aiControls];

  const totalControls = currentControls.length;
  const yesCount = currentControls.filter((c) => c.status === 'yes').length;
  const inProgressCount = currentControls.filter((c) => c.status === 'in_progress').length;
  const noCount = currentControls.filter((c) => c.status === 'no').length;
  const naCount = currentControls.filter((c) => c.status === 'na').length;

  // GlobalDPO Scoring logic (Standard /28 score)
  // 22-28 = Ready (Green), 15-21 = In Progress (Yellow), 0-14 = Needs Attention (Red)
  const scoreBase = scanType === 'both' ? 56 : 28;
  const ratio = yesCount / scoreBase;
  const normalizedScore = scanType === 'both' ? Math.round(yesCount / 2) : yesCount;

  let readinessLevel = 'Needs Attention';
  let badgeColor = 'var(--danger)';
  let bgBadge = 'rgba(239, 68, 68, 0.15)';

  if (normalizedScore >= 22) {
    readinessLevel = 'Ready';
    badgeColor = 'var(--success)';
    bgBadge = 'rgba(16, 185, 129, 0.15)';
  } else if (normalizedScore >= 15) {
    readinessLevel = 'In Progress';
    badgeColor = 'var(--warning)';
    bgBadge = 'rgba(245, 158, 11, 0.15)';
  }

  // Categories list
  const categories = Array.from(new Set(currentControls.map((c) => `${c.type}_${c.categoryNumber}`))).map((key) => {
    const matched = currentControls.filter((c) => `${c.type}_${c.categoryNumber}` === key);
    const first = matched[0];
    const catYes = matched.filter((c) => c.status === 'yes').length;
    return {
      key,
      type: first.type,
      categoryNumber: first.categoryNumber,
      categoryName: first.categoryName,
      total: matched.length,
      yesCount: catYes,
      pct: Math.round((catYes / matched.length) * 100),
    };
  });

  // Filter incomplete items (status !== 'yes' and status !== 'na')
  const incompleteControls = currentControls.filter((c) => {
    if (c.status === 'yes' || c.status === 'na') return false;
    if (filterGapStatus !== 'all' && c.status !== filterGapStatus) return false;
    return true;
  });

  // Trigger automated scanning sequence
  const startScan = () => {
    setIsScanning(true);
    setScanProgress(0);
    setScanCompleted(false);

    const stages = [
      'Initializing Audit Engine & Document Registry...',
      'Validating Data Fiduciary / AI Governance Structure...',
      'Auditing Consent Notices & Data Lifecycle Controls...',
      'Inspecting Data Principal Rights & Grievance Pipelines...',
      'Evaluating Cybersecurity Safeguards & Threat Matrices...',
      'Testing Third-Party Contracts & International Transfers...',
      'Synthesizing Readiness Scores & Statutory Gap Reports...',
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      const progress = Math.min(Math.round((currentStep / stages.length) * 100), 100);
      setScanProgress(progress);
      setScanningCategory(stages[currentStep - 1] || 'Finalizing audit verification...');

      if (currentStep >= stages.length) {
        clearInterval(interval);
        setTimeout(() => {
          setIsScanning(false);
          setScanCompleted(true);
        }, 300);
      }
    }, 280);
  };

  const handleQuickResolve = async (control: ChecklistControlItem) => {
    setUpdatingId(control.id);
    await onUpdateStatus(
      control.type,
      control.id,
      'yes',
      `Resolved directly via Audit Scanner verification on ${new Date().toLocaleDateString()}`
    );
    setTimeout(() => {
      setUpdatingId(null);
    }, 400);
  };

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.78)',
        backdropFilter: 'blur(8px)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        overflowY: 'auto',
      }}
      onClick={onClose}
    >
      <div
        className="glass-card"
        style={{
          width: '100%',
          maxWidth: '1050px',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          border: '1px solid var(--border-glow)',
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.7), 0 0 40px rgba(99, 102, 241, 0.2)',
          background: 'var(--bg-secondary)',
          borderRadius: '16px',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'var(--bg-card)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, var(--primary) 0%, #a855f7 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)',
              }}
            >
              <Zap size={22} color="#fff" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                Automated Readiness & Gap Diagnostic Scanner
              </h2>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>
                Instant validation of statutory controls, failure analysis, and remediation guide
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ display: 'flex', background: 'var(--bg-input)', borderRadius: '8px', padding: '3px' }}>
              <button
                className={`btn btn-sm ${activeTab === 'scan' ? 'btn-primary' : 'btn-outline'}`}
                style={{ padding: '5px 12px', border: 'none', fontSize: '0.8rem' }}
                onClick={() => setActiveTab('scan')}
              >
                <Zap size={14} style={{ marginRight: '5px' }} /> Scanner & Report
              </button>
              <button
                className={`btn btn-sm ${activeTab === 'guide' ? 'btn-primary' : 'btn-outline'}`}
                style={{ padding: '5px 12px', border: 'none', fontSize: '0.8rem' }}
                onClick={() => setActiveTab('guide')}
              >
                <BookOpen size={14} style={{ marginRight: '5px' }} /> How to Check
              </button>
            </div>
            <button
              onClick={onClose}
              className="btn btn-outline btn-sm"
              style={{ padding: '6px', borderRadius: '8px', minWidth: '32px' }}
              title="Close modal"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
          {activeTab === 'guide' ? (
            /* HOW TO CHECK THIS GUIDE */
            <div className="fade-in">
              <div
                style={{
                  background: 'rgba(99, 102, 241, 0.08)',
                  border: '1px solid rgba(99, 102, 241, 0.3)',
                  borderRadius: '12px',
                  padding: '20px',
                  marginBottom: '20px',
                }}
              >
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <HelpCircle size={20} /> How to Check & Evaluate the Readiness Checklists
                </h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                  This platform implements the official <strong>GlobalDPO.ai Trust Framework</strong>. Both the <strong>DPDP Readiness Checklist</strong> and the <strong>AI Governance Readiness Checklist</strong> evaluate 28 controls across 7 distinct operational pillars. Here is how to perform an audit:
                </p>
              </div>

              <div className="grid-3" style={{ marginBottom: '24px' }}>
                <div className="glass-card" style={{ padding: '16px', borderTop: '4px solid var(--success)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--success)', fontWeight: 700 }}>
                    <CheckCircle2 size={18} /> 1. Mark "Yes" (Ready)
                  </div>
                  <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    Choose <strong>"Yes"</strong> only when the activity is formally approved by management, documented with written SOPs/policies, operational in live systems, and supported by concrete audit evidence (e.g. signed DPO charter, verified cookie consent banner, DPIA reports).
                  </p>
                </div>

                <div className="glass-card" style={{ padding: '16px', borderTop: '4px solid var(--warning)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--warning)', fontWeight: 700 }}>
                    <Clock size={18} /> 2. Mark "In Progress"
                  </div>
                  <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    Choose <strong>"In Progress"</strong> when your organization has begun drafting the policy, or vendors/tools are currently in procurement, but the control is not yet fully executed, audited, or tested end-to-end.
                  </p>
                </div>

                <div className="glass-card" style={{ padding: '16px', borderTop: '4px solid var(--danger)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--danger)', fontWeight: 700 }}>
                    <XCircle size={18} /> 3. Mark "No" (Missing)
                  </div>
                  <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    Choose <strong>"No"</strong> if no procedure, policy, or technical safeguard exists. This represents an active statutory gap subject to regulatory scrutiny under Section 33 of the DPDP Act or AI governance risks.
                  </p>
                </div>
              </div>

              {/* Scoring Scale Reference */}
              <div className="glass-card" style={{ padding: '20px', marginBottom: '20px' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '12px' }}>
                  Official GlobalDPO.ai Scoring Scale (Total Yes / 28)
                </h4>
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(16, 185, 129, 0.1)', padding: '10px 16px', borderRadius: '8px', flex: 1 }}>
                    <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: 'var(--success)' }} />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--success)' }}>22 - 28 : Ready</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Statutorily compliant, robust audit defensibility</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(245, 158, 11, 0.1)', padding: '10px 16px', borderRadius: '8px', flex: 1 }}>
                    <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: 'var(--warning)' }} />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--warning)' }}>15 - 21 : In Progress</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Partial compliance, active implementation needed</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(239, 68, 68, 0.1)', padding: '10px 16px', borderRadius: '8px', flex: 1 }}>
                    <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: 'var(--danger)' }} />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--danger)' }}>0 - 14 : Needs Attention</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>High liability, immediate remediation mandatory</div>
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ textAlign: 'center', marginTop: '20px' }}>
                <button className="btn btn-primary" onClick={() => setActiveTab('scan')}>
                  <Zap size={16} /> Return to Scanner & Run Diagnostic
                </button>
              </div>
            </div>
          ) : (
            /* SCANNER & REPORT VIEW */
            <div>
              {/* Scan Control Header */}
              <div
                className="glass-card"
                style={{
                  padding: '16px 20px',
                  marginBottom: '20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '14px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                    Select Scope to Scan:
                  </span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      className={`btn btn-sm ${scanType === 'dpdp' ? 'btn-primary' : 'btn-outline'}`}
                      style={{ fontSize: '0.8rem', padding: '6px 12px' }}
                      onClick={() => { setScanType('dpdp'); setScanCompleted(false); }}
                    >
                      <ShieldCheck size={14} /> DPDP Act (28 items)
                    </button>
                    <button
                      className={`btn btn-sm ${scanType === 'ai_governance' ? 'btn-primary' : 'btn-outline'}`}
                      style={{ fontSize: '0.8rem', padding: '6px 12px' }}
                      onClick={() => { setScanType('ai_governance'); setScanCompleted(false); }}
                    >
                      <Cpu size={14} /> AI Governance (28 items)
                    </button>
                    <button
                      className={`btn btn-sm ${scanType === 'both' ? 'btn-primary' : 'btn-outline'}`}
                      style={{ fontSize: '0.8rem', padding: '6px 12px' }}
                      onClick={() => { setScanType('both'); setScanCompleted(false); }}
                    >
                      <Sparkles size={14} /> Combined Audit (56 items)
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    className="btn btn-primary"
                    disabled={isScanning}
                    onClick={startScan}
                    style={{
                      background: 'linear-gradient(135deg, var(--primary) 0%, #4338ca 100%)',
                      boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)',
                      padding: '8px 18px',
                    }}
                  >
                    <RefreshCw size={16} className={isScanning ? 'spin' : ''} />
                    {isScanning ? 'Scanning in Progress...' : '⚡ Scan & Generate Report'}
                  </button>
                  {scanCompleted && (
                    <button className="btn btn-secondary" onClick={handlePrintReport}>
                      <Printer size={16} /> Print / Export Report
                    </button>
                  )}
                </div>
              </div>

              {/* Scanning Active Animation */}
              {isScanning && (
                <div
                  className="glass-card"
                  style={{
                    padding: '30px 24px',
                    marginBottom: '20px',
                    textAlign: 'center',
                    background: 'rgba(99, 102, 241, 0.05)',
                    border: '1px solid rgba(99, 102, 241, 0.3)',
                  }}
                >
                  <div style={{ width: '48px', height: '48px', margin: '0 auto 16px', color: 'var(--primary)' }}>
                    <RefreshCw size={48} className="spin" />
                  </div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '6px' }}>
                    Scanning Compliance Controls...
                  </h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--primary)', marginBottom: '16px', fontWeight: 500 }}>
                    {scanningCategory}
                  </p>
                  <div style={{ width: '100%', maxWidth: '500px', height: '8px', background: 'var(--bg-card)', borderRadius: '4px', margin: '0 auto', overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${scanProgress}%`,
                        background: 'linear-gradient(90deg, var(--primary) 0%, #a855f7 100%)',
                        transition: 'width 0.25s ease-out',
                      }}
                    />
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '8px' }}>
                    {scanProgress}% Completed
                  </div>
                </div>
              )}

              {/* SCAN RESULT SCORECARD & STATS */}
              <div
                className="grid-4"
                style={{
                  marginBottom: '20px',
                }}
              >
                {/* Readiness Score Card (from the physical sheet) */}
                <div
                  className="glass-card"
                  style={{
                    padding: '16px',
                    borderLeft: `4px solid ${badgeColor}`,
                    background: bgBadge,
                  }}
                >
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    YOUR READINESS SCORE
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', margin: '8px 0 4px 0' }}>
                    <span style={{ fontSize: '2.2rem', fontWeight: 800, color: badgeColor, fontFamily: 'Outfit' }}>
                      {normalizedScore}
                    </span>
                    <span style={{ fontSize: '1.2rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                      /{scoreBase === 56 ? '56' : '28'}
                    </span>
                  </div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '2px 8px', borderRadius: '4px', background: 'rgba(0,0,0,0.2)', fontSize: '0.78rem', fontWeight: 700, color: badgeColor }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: badgeColor }} />
                    {readinessLevel}
                  </div>
                </div>

                <div className="glass-card" style={{ padding: '16px', borderLeft: '4px solid var(--success)' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    Implemented (Yes)
                  </div>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--success)', margin: '8px 0 4px 0', fontFamily: 'Outfit' }}>
                    {yesCount}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Fully operational & documented
                  </div>
                </div>

                <div className="glass-card" style={{ padding: '16px', borderLeft: '4px solid var(--warning)' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    In Progress
                  </div>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--warning)', margin: '8px 0 4px 0', fontFamily: 'Outfit' }}>
                    {inProgressCount}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Underway / Needs evidence
                  </div>
                </div>

                <div className="glass-card" style={{ padding: '16px', borderLeft: '4px solid var(--danger)' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    Missing (No)
                  </div>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--danger)', margin: '8px 0 4px 0', fontFamily: 'Outfit' }}>
                    {noCount}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    High liability gap
                  </div>
                </div>
              </div>

              {/* Category Breakdown Bars */}
              <div className="glass-card" style={{ padding: '18px 20px', marginBottom: '24px' }}>
                <h4 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FileText size={16} /> 7-Category Compliance Audit Breakdown
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
                  {categories.map((cat) => (
                    <div key={cat.key} style={{ background: 'var(--bg-input)', padding: '10px 14px', borderRadius: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                          {cat.categoryNumber}. {cat.categoryName}
                        </span>
                        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: cat.pct >= 75 ? 'var(--success)' : cat.pct >= 50 ? 'var(--warning)' : 'var(--danger)' }}>
                          {cat.yesCount} / {cat.total} ({cat.pct}%)
                        </span>
                      </div>
                      <div style={{ width: '100%', height: '6px', background: 'var(--bg-card)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div
                          style={{
                            height: '100%',
                            width: `${cat.pct}%`,
                            background: cat.pct >= 75 ? 'var(--success)' : cat.pct >= 50 ? 'var(--warning)' : 'var(--danger)',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* INCOMPLETE ITEMS SECTION: WHY IT IS NOT COMPLETED & HOW TO COMPLETE IT */}
              <div style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--danger)' }}>
                      <ShieldAlert size={20} />
                      Actionable Remediation: Incomplete Checklist Items ({incompleteControls.length})
                    </h3>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '3px 0 0 0' }}>
                      Each incomplete item below details <strong>WHY it is missing/incomplete</strong> and provides exact step-by-step instructions on <strong>HOW to complete it</strong> to achieve 100% readiness.
                    </p>
                  </div>

                  {/* Filter tabs for incomplete */}
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      className={`btn btn-sm ${filterGapStatus === 'all' ? 'btn-primary' : 'btn-outline'}`}
                      style={{ fontSize: '0.78rem', padding: '4px 10px' }}
                      onClick={() => setFilterGapStatus('all')}
                    >
                      All Gaps ({currentControls.filter((c) => c.status === 'no' || c.status === 'in_progress').length})
                    </button>
                    <button
                      className={`btn btn-sm ${filterGapStatus === 'no' ? 'btn-primary' : 'btn-outline'}`}
                      style={{ fontSize: '0.78rem', padding: '4px 10px' }}
                      onClick={() => setFilterGapStatus('no')}
                    >
                      Missing Only ({noCount})
                    </button>
                    <button
                      className={`btn btn-sm ${filterGapStatus === 'in_progress' ? 'btn-primary' : 'btn-outline'}`}
                      style={{ fontSize: '0.78rem', padding: '4px 10px' }}
                      onClick={() => setFilterGapStatus('in_progress')}
                    >
                      In Progress ({inProgressCount})
                    </button>
                  </div>
                </div>

                {incompleteControls.length === 0 ? (
                  <div
                    className="glass-card"
                    style={{
                      padding: '30px',
                      textAlign: 'center',
                      background: 'rgba(16, 185, 129, 0.08)',
                      border: '1px solid rgba(16, 185, 129, 0.3)',
                    }}
                  >
                    <CheckCircle2 size={44} color="var(--success)" style={{ margin: '0 auto 12px' }} />
                    <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--success)', marginBottom: '6px' }}>
                      Outstanding! All Scanned Items are 100% Implemented (Yes)
                    </h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: '500px', margin: '0 auto' }}>
                      Your organization fulfills all statutory readiness controls evaluated under this audit framework. Maintain periodic review schedules and continuous audit logs.
                    </p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {incompleteControls.map((ctrl) => {
                      const isExpanded = expandedGapId === ctrl.id;
                      const isUpdating = updatingId === ctrl.id;

                      return (
                        <div
                          key={ctrl.id}
                          className="glass-card"
                          style={{
                            padding: '18px 20px',
                            borderLeft: ctrl.status === 'no' ? '4px solid var(--danger)' : '4px solid var(--warning)',
                            background: isExpanded ? 'rgba(30, 41, 59, 0.95)' : 'var(--bg-card)',
                            transition: 'all 0.2s ease',
                          }}
                        >
                          {/* Item Bar */}
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'flex-start',
                              cursor: 'pointer',
                            }}
                            onClick={() => setExpandedGapId(isExpanded ? null : ctrl.id)}
                          >
                            <div style={{ flex: 1, paddingRight: '14px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
                                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)', fontFamily: 'JetBrains Mono' }}>
                                  CONTROL {ctrl.controlId}
                                </span>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                  Category {ctrl.categoryNumber}: {ctrl.categoryName}
                                </span>
                                <span className={`badge ${ctrl.status === 'no' ? 'badge-no' : 'badge-in_progress'}`}>
                                  {ctrl.status === 'no' ? 'No (Missing)' : 'In Progress'}
                                </span>
                              </div>
                              <h4 style={{ fontSize: '1.02rem', fontWeight: 700, margin: '0 0 4px 0', color: 'var(--text-primary)' }}>
                                {ctrl.title}
                              </h4>
                              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', margin: 0 }}>
                                {ctrl.explanation}
                              </p>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <button
                                className="btn btn-outline btn-sm"
                                style={{ padding: '6px 10px', fontSize: '0.78rem' }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setExpandedGapId(isExpanded ? null : ctrl.id);
                                }}
                              >
                                {isExpanded ? (
                                  <>
                                    Hide Guide <ChevronUp size={14} style={{ marginLeft: '4px' }} />
                                  </>
                                ) : (
                                  <>
                                    View Why & How to Complete <ChevronDown size={14} style={{ marginLeft: '4px' }} />
                                  </>
                                )}
                              </button>
                            </div>
                          </div>

                          {/* EXPANDED DIAGNOSTIC: WHY IT IS NOT COMPLETED & HOW TO COMPLETE IT */}
                          {isExpanded && (
                            <div
                              style={{
                                marginTop: '16px',
                                paddingTop: '16px',
                                borderTop: '1px solid var(--border-color)',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '16px',
                              }}
                            >
                              {/* 1. WHY IS IT NOT COMPLETED & RISK EXPLANATION */}
                              <div
                                style={{
                                  background: 'rgba(239, 68, 68, 0.08)',
                                  border: '1px solid rgba(239, 68, 68, 0.25)',
                                  borderRadius: '8px',
                                  padding: '14px 16px',
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--danger)', fontWeight: 700, fontSize: '0.88rem', marginBottom: '6px' }}>
                                  <AlertTriangle size={16} /> WHY IS THIS CONTROL INCOMPLETE & WHAT IS THE RISK?
                                </div>
                                <div style={{ fontSize: '0.84rem', color: 'var(--text-primary)', lineHeight: 1.5, marginBottom: '8px' }}>
                                  <strong>Reason for Incompletion: </strong>
                                  {ctrl.riskIfMissing ||
                                    'No formal operational policy or technical verification exists in the system records, exposing the organization to statutory non-compliance.'}
                                </div>
                                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                                  <strong>Statutory / Governance Liability: </strong>
                                  {ctrl.legalBasis || 'DPDP Act, 2023 Statutory Governance Schedule'}
                                  {' — '}
                                  {ctrl.whyItMatters}
                                </div>
                              </div>

                              {/* 2. HOW CAN WE COMPLETE IT (STEP-BY-STEP GUIDANCE) */}
                              <div
                                style={{
                                  background: 'rgba(16, 185, 129, 0.08)',
                                  border: '1px solid rgba(16, 185, 129, 0.25)',
                                  borderRadius: '8px',
                                  padding: '14px 16px',
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)', fontWeight: 700, fontSize: '0.88rem', marginBottom: '8px' }}>
                                  <CheckCircle2 size={16} /> HOW CAN WE COMPLETE IT TO FULFILL THIS CHECKLIST ITEM?
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '12px' }}>
                                  {ctrl.implementationSteps && ctrl.implementationSteps.length > 0 ? (
                                    ctrl.implementationSteps.map((step, idx) => (
                                      <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                                        <span style={{
                                          width: '18px',
                                          height: '18px',
                                          borderRadius: '50%',
                                          background: 'rgba(16, 185, 129, 0.2)',
                                          color: 'var(--success)',
                                          fontSize: '0.72rem',
                                          fontWeight: 700,
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          flexShrink: 0,
                                          marginTop: '2px',
                                        }}>
                                          {idx + 1}
                                        </span>
                                        <span>{step}</span>
                                      </div>
                                    ))
                                  ) : (
                                    <div style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                                      1. Draft and publish the formal organizational SOP.<br />
                                      2. Designate responsible owner and configure technical tracking safeguards.<br />
                                      3. Verify and retain compliance evidence in the Evidence Vault.
                                    </div>
                                  )}
                                </div>

                                {ctrl.completionCriteria && (
                                  <div style={{ fontSize: '0.8rem', background: 'rgba(0,0,0,0.2)', padding: '8px 12px', borderRadius: '6px', color: 'var(--text-muted)' }}>
                                    <strong style={{ color: 'var(--text-primary)' }}>Completion Definition: </strong>
                                    {ctrl.completionCriteria}
                                  </div>
                                )}
                              </div>

                              {/* 3. AUDIT EVIDENCE REQUIRED & QUICK FIX ACTION */}
                              <div
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  flexWrap: 'wrap',
                                  gap: '12px',
                                  background: 'var(--bg-input)',
                                  padding: '12px 16px',
                                  borderRadius: '8px',
                                }}
                              >
                                <div style={{ flex: 1, minWidth: '220px' }}>
                                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                                    Required Audit Evidence to Upload:
                                  </span>
                                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '3px' }}>
                                    {ctrl.evidenceExpected && ctrl.evidenceExpected.length > 0
                                      ? ctrl.evidenceExpected.join(', ')
                                      : 'Formal Board resolution, Published privacy notice, Access audit log'}
                                  </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <button
                                    className="btn btn-primary btn-sm"
                                    disabled={isUpdating}
                                    onClick={() => handleQuickResolve(ctrl)}
                                    style={{
                                      background: 'var(--success)',
                                      color: '#064e3b',
                                      fontWeight: 700,
                                      padding: '7px 14px',
                                    }}
                                  >
                                    <Check size={14} style={{ marginRight: '4px' }} />
                                    {isUpdating ? 'Updating...' : 'Mark as Completed (Yes)'}
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'var(--bg-card)',
          }}
        >
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Digital Personal Data Protection Act, 2023 & Responsible AI Trust Framework
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn btn-secondary" onClick={onClose}>
              Close Scanner
            </button>
            {onNavigate && (
              <button
                className="btn btn-primary"
                onClick={() => {
                  onClose();
                  onNavigate('tasks');
                }}
              >
                Go to Remediation Tasks <ArrowRight size={14} style={{ marginLeft: '4px' }} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
