import React, { useState, useRef } from 'react';
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  Cpu,
  Network,
  Lock,
  Bug,
  Radar,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronDown,
  ChevronUp,
  Play,
  Printer,
  Download,
  RefreshCw,
  Globe,
  Server,
  Key,
  FileWarning,
  Activity,
  Eye,
  Zap,
  Terminal,
  Database,
  Wifi,
  X,
} from 'lucide-react';
import {
  ChecklistControlItem,
  FullScanReport,
  ControlScanResult,
  CyberTestResult,
  TestStatus,
  SeverityLevel,
} from '../types';
import { api } from '../services/api';

interface CybersecurityScannerViewProps {
  dpdpControls: ChecklistControlItem[];
  aiControls: ChecklistControlItem[];
  organizationName: string;
}

// ─── Color helpers ─────────────────────────────────────────────────────────

function statusColor(status: TestStatus): string {
  return status === 'pass' ? 'var(--success)' :
    status === 'fail' ? 'var(--danger)' :
    status === 'warning' ? 'var(--warning)' :
    status === 'error' ? '#f97316' : 'var(--text-muted)';
}

function severityColor(sev: SeverityLevel): string {
  return sev === 'critical' ? '#ef4444' :
    sev === 'high' ? '#f97316' :
    sev === 'medium' ? '#eab308' :
    sev === 'low' ? '#22c55e' : 'var(--text-muted)';
}

function severityBg(sev: SeverityLevel): string {
  return sev === 'critical' ? 'rgba(239,68,68,0.12)' :
    sev === 'high' ? 'rgba(249,115,22,0.12)' :
    sev === 'medium' ? 'rgba(234,179,8,0.12)' :
    sev === 'low' ? 'rgba(34,197,94,0.12)' : 'var(--bg-input)';
}

function StatusIcon({ status, size = 16 }: { status: TestStatus; size?: number }) {
  if (status === 'pass') return <CheckCircle2 size={size} color="var(--success)" />;
  if (status === 'fail') return <XCircle size={size} color="var(--danger)" />;
  if (status === 'warning') return <AlertTriangle size={size} color="var(--warning)" />;
  if (status === 'error') return <XCircle size={size} color="#f97316" />;
  return <Clock size={size} color="var(--text-muted)" />;
}

function ScoreRing({ score, size = 80 }: { score: number; size?: number }) {
  const r = size / 2 - 8;
  const circ = 2 * Math.PI * r;
  const fill = (score / 100) * circ;
  const color = score >= 75 ? 'var(--success)' : score >= 50 ? 'var(--warning)' : 'var(--danger)';
  return (
    <svg width={size} height={size}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--bg-input)" strokeWidth={8} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={color} strokeWidth={8}
        strokeDasharray={`${fill} ${circ}`}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text x={size / 2} y={size / 2 + 5} textAnchor="middle" fill={color} fontSize="14" fontWeight="700" fontFamily="Outfit">
        {score}%
      </text>
    </svg>
  );
}

// ─── Scan Stage Animation ──────────────────────────────────────────────────

const SCAN_STAGES = [
  { icon: <Network size={18} />, label: 'Network Port Scan (Nmap-style)' },
  { icon: <Lock size={18} />, label: 'TLS/SSL Certificate Analysis' },
  { icon: <Shield size={18} />, label: 'HTTP Security Header Audit' },
  { icon: <Bug size={18} />, label: 'Vulnerability Assessment (OWASP)' },
  { icon: <Radar size={18} />, label: 'Penetration Testing Vectors' },
  { icon: <FileWarning size={18} />, label: 'Malware & Threat Intelligence' },
  { icon: <Activity size={18} />, label: 'Per-Checklist Control Tests' },
];

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────

export const CybersecurityScannerView: React.FC<CybersecurityScannerViewProps> = ({
  dpdpControls,
  aiControls,
  organizationName,
}) => {
  const defaultTarget = typeof window !== 'undefined' && window.location.hostname !== 'localhost'
    ? window.location.origin
    : 'http://localhost:5000';
  const [targetUrl, setTargetUrl] = useState(defaultTarget);
  const [scanScope, setScanScope] = useState<'dpdp' | 'ai_governance' | 'full'>('dpdp');
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [currentStage, setCurrentStage] = useState('');
  const [currentControlId, setCurrentControlId] = useState<string | null>(null);
  const [report, setReport] = useState<FullScanReport | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'controls' | 'pentest' | 'nmap' | 'vuln' | 'malware' | 'tls' | 'headers'>('overview');
  const [expandedControlId, setExpandedControlId] = useState<string | null>(null);
  const [expandedTestId, setExpandedTestId] = useState<string | null>(null);
  const reportRef = useRef<HTMLDivElement>(null);

  const controlsToScan = scanScope === 'dpdp'
    ? dpdpControls.map(c => ({ controlId: c.controlId, title: c.title, type: 'dpdp' as const }))
    : scanScope === 'ai_governance'
    ? aiControls.map(c => ({ controlId: c.controlId, title: c.title, type: 'ai_governance' as const }))
    : [
        ...dpdpControls.map(c => ({ controlId: c.controlId, title: c.title, type: 'dpdp' as const })),
        ...aiControls.map(c => ({ controlId: c.controlId, title: c.title, type: 'ai_governance' as const })),
      ];

  // Simulated progress updates while waiting for backend
  const startScanSimulation = () => {
    let step = 0;
    const totalSteps = SCAN_STAGES.length;
    const interval = setInterval(() => {
      if (step < totalSteps) {
        const progress = Math.min(Math.round(((step + 1) / totalSteps) * 90), 90);
        setScanProgress(progress);
        setCurrentStage(SCAN_STAGES[step].label);
        step++;
      } else {
        clearInterval(interval);
        setCurrentStage('Processing results and generating report...');
        setScanProgress(95);
      }
    }, 800);
    return () => clearInterval(interval);
  };

  const handleStartScan = async () => {
    if (!targetUrl.trim()) {
      setScanError('Please enter a target URL to scan.');
      return;
    }

    setIsScanning(true);
    setScanProgress(0);
    setScanError(null);
    setReport(null);
    setActiveTab('overview');

    const cleanup = startScanSimulation();

    try {
      const result = await api.runCybersecurityScan({
        targetUrl: targetUrl.trim(),
        controls: controlsToScan,
        scanType: scanScope,
        organizationName,
      });

      cleanup();
      setScanProgress(100);
      setCurrentStage('Scan complete!');
      setReport(result as FullScanReport);
    } catch (err: unknown) {
      cleanup();
      setScanError(
        err instanceof Error
          ? err.message
          : 'Scan failed. Please ensure the backend server is running and the target URL is accessible.'
      );
      setScanProgress(0);
    } finally {
      setIsScanning(false);
    }
  };

  const handlePrint = () => window.print();

  const handleExportJSON = () => {
    if (!report) return;
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cybersec-scan-${report.scanId}.json`;
    a.click();
  };

  // ─── Overview Tab ─────────────────────────────────────────────────────────

  const renderOverview = () => {
    if (!report) return null;
    const { nmapScanResults: nmap, tlsAnalysisResult: tls, headerAuditResult: headers, malwareCheckResults: malware } = report;
    const tlsColor = tls.score === 'A+' || tls.score === 'A' ? 'var(--success)' : tls.score === 'B' ? 'var(--warning)' : 'var(--danger)';

    return (
      <div className="fade-in">
        {/* Executive Summary */}
        <div className="glass-card" style={{ padding: '20px', marginBottom: '20px', borderLeft: '4px solid var(--primary)' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Eye size={18} color="var(--primary)" /> Executive Summary
          </h3>
          <pre style={{ fontFamily: 'inherit', fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.6, whiteSpace: 'pre-wrap', margin: 0 }}>
            {report.executiveSummary}
          </pre>
        </div>

        {/* Score Cards */}
        <div className="grid-4" style={{ marginBottom: '20px' }}>
          <div className="glass-card" style={{ padding: '20px', textAlign: 'center', borderTop: '3px solid var(--primary)' }}>
            <ScoreRing score={report.overallComplianceScore} size={90} />
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', marginTop: '8px', textTransform: 'uppercase' }}>
              Overall Score
            </div>
          </div>
          <div className="glass-card" style={{ padding: '20px', textAlign: 'center', borderTop: '3px solid var(--danger)' }}>
            <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--danger)', fontFamily: 'Outfit' }}>{report.criticalFindings.length}</div>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Critical Findings</div>
          </div>
          <div className="glass-card" style={{ padding: '20px', textAlign: 'center', borderTop: '3px solid #f97316' }}>
            <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#f97316', fontFamily: 'Outfit' }}>{report.highFindings.length}</div>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>High Findings</div>
          </div>
          <div className="glass-card" style={{ padding: '20px', textAlign: 'center', borderTop: '3px solid var(--success)' }}>
            <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--success)', fontFamily: 'Outfit' }}>
              {report.totalDurationMs < 1000 ? `${report.totalDurationMs}ms` : `${(report.totalDurationMs / 1000).toFixed(1)}s`}
            </div>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Scan Duration</div>
          </div>
        </div>

        {/* Live Target Recon & DNS Intelligence */}
        {report.reconSummary && (
          <div className="glass-card" style={{ padding: '18px', marginBottom: '20px', borderLeft: '4px solid #06b6d4' }}>
            <h4 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px', color: '#38bdf8' }}>
              <Globe size={16} /> Live Target Reconnaissance & DNS Intelligence
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px', fontSize: '0.8rem' }}>
              <div style={{ background: 'var(--bg-input)', padding: '10px', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Resolved IP(s) & Latency</div>
                <div style={{ fontWeight: 700, fontFamily: 'JetBrains Mono', color: '#fff', marginTop: '3px' }}>
                  {report.reconSummary.resolvedIps.join(', ') || 'Unresolved'} · {report.reconSummary.responseTimeMs}ms
                </div>
              </div>
              <div style={{ background: 'var(--bg-input)', padding: '10px', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>HTTP Status & Stack</div>
                <div style={{ fontWeight: 700, color: report.reconSummary.httpStatus > 0 ? 'var(--success)' : 'var(--danger)', marginTop: '3px' }}>
                  HTTP {report.reconSummary.httpStatus || 'Unreachable'} · {report.reconSummary.serverStack}
                </div>
              </div>
              <div style={{ background: 'var(--bg-input)', padding: '10px', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>DNS Anti-Spoofing</div>
                <div style={{ fontWeight: 700, color: '#fff', marginTop: '3px' }}>
                  {report.reconSummary.isLocalTarget
                    ? 'Loopback Host'
                    : `SPF: ${report.reconSummary.hasSpf ? '✓' : '✗'} · DMARC: ${report.reconSummary.hasDmarc ? '✓' : '✗'}`}
                </div>
              </div>
              <div style={{ background: 'var(--bg-input)', padding: '10px', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Discovered Endpoints & Trackers</div>
                <div style={{ fontWeight: 700, color: '#fff', marginTop: '3px' }}>
                  {report.reconSummary.discoveredEndpoints.length} route(s) · {report.reconSummary.externalDomains.length} external host(s)
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Infrastructure Quick View */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px', marginBottom: '20px' }}>
          {/* Nmap */}
          <div className="glass-card" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <Network size={18} color="var(--primary)" />
              <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Network Exposure</span>
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: nmap.riskySvcPorts.length > 0 ? 'var(--danger)' : 'var(--success)', fontFamily: 'Outfit' }}>
              {nmap.openPorts.length}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>open ports ({nmap.riskySvcPorts.length} high-risk)</div>
            {nmap.riskySvcPorts.length > 0 && (
              <div style={{ marginTop: '8px', fontSize: '0.78rem', color: 'var(--danger)' }}>
                ⚠ {nmap.riskySvcPorts.map(p => `${p.port}/${p.service}`).join(', ')}
              </div>
            )}
          </div>

          {/* TLS */}
          <div className="glass-card" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <Lock size={18} color="var(--primary)" />
              <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>TLS / SSL</span>
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: tlsColor, fontFamily: 'Outfit' }}>{tls.score}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{tls.protocol} · {tls.cipherSuite.slice(0, 22)}...</div>
            {tls.vulnerabilities.length > 0 && (
              <div style={{ marginTop: '8px', fontSize: '0.78rem', color: 'var(--danger)' }}>
                {tls.vulnerabilities.length} issue(s) detected
              </div>
            )}
          </div>

          {/* Headers */}
          <div className="glass-card" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <Shield size={18} color="var(--primary)" />
              <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Security Headers</span>
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: headers.overallGrade === 'A' ? 'var(--success)' : headers.overallGrade === 'B' ? 'var(--warning)' : 'var(--danger)', fontFamily: 'Outfit' }}>
              {headers.overallGrade}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {headers.headers.filter(h => !h.present).length} missing header(s)
            </div>
            {headers.missingCritical.length > 0 && (
              <div style={{ marginTop: '8px', fontSize: '0.78rem', color: 'var(--danger)' }}>
                Critical: {headers.missingCritical.join(', ')}
              </div>
            )}
          </div>

          {/* Malware */}
          <div className="glass-card" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <Bug size={18} color="var(--primary)" />
              <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Malware Score</span>
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: malware.reputationScore >= 80 ? 'var(--success)' : malware.reputationScore >= 50 ? 'var(--warning)' : 'var(--danger)', fontFamily: 'Outfit' }}>
              {malware.reputationScore}/100
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{malware.signatureMatches} threat indicator(s)</div>
            {malware.threatIndicators.length > 0 && (
              <div style={{ marginTop: '8px', fontSize: '0.78rem', color: 'var(--danger)' }}>
                {malware.threatIndicators[0].type}
              </div>
            )}
          </div>
        </div>

        {/* Vulnerability Results */}
        <div className="glass-card" style={{ padding: '18px', marginBottom: '20px' }}>
          <h4 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Bug size={16} /> OWASP Vulnerability Assessment Results ({report.vulnerabilityResults.length} checks)
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '10px' }}>
            {report.vulnerabilityResults.map((vuln) => (
              <div key={vuln.id} style={{ background: severityBg(vuln.status === 'detected' ? vuln.severity : 'low'), borderRadius: '8px', padding: '12px', border: `1px solid ${vuln.status === 'detected' ? severityColor(vuln.severity) : 'transparent'}20` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.82rem', color: vuln.status === 'detected' ? severityColor(vuln.severity) : 'var(--success)' }}>
                    {vuln.name}
                  </span>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '2px 6px', borderRadius: '4px', background: vuln.status === 'detected' ? severityBg(vuln.severity) : 'rgba(34,197,94,0.15)', color: vuln.status === 'detected' ? severityColor(vuln.severity) : 'var(--success)' }}>
                    {vuln.status === 'detected' ? '⚠ DETECTED' : '✓ CLEAR'}
                  </span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{vuln.cveId} · CVSS: {vuln.cvssScore}</div>
                {vuln.status === 'detected' && (
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
                    {vuln.remediation.slice(0, 120)}...
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // ─── Controls Tab ─────────────────────────────────────────────────────────

  const renderControls = () => {
    if (!report) return null;
    return (
      <div className="fade-in">
        <div style={{ marginBottom: '16px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)' }}>
            <Activity size={18} /> Per-Checklist Control Security Test Results ({report.controlResults.length} controls)
          </h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '4px 0 0' }}>
            Each DPDP checklist item was tested with relevant cybersecurity probes. Expand a control to see what tests were performed, findings, and remediation steps.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {report.controlResults.map((ctrl) => {
            const uniqueCtrlKey = `${ctrl.controlType || 'dpdp'}-${ctrl.controlId}`;
            const isExpanded = expandedControlId === uniqueCtrlKey;
            const borderColor = ctrl.overallStatus === 'pass' ? 'var(--success)' : ctrl.overallStatus === 'fail' ? 'var(--danger)' : ctrl.overallStatus === 'info' ? 'var(--primary)' : 'var(--warning)';

            return (
              <div key={uniqueCtrlKey} className="glass-card" style={{ padding: '16px 20px', borderLeft: `4px solid ${borderColor}` }}>
                {/* Control Header */}
                <div
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                  onClick={() => setExpandedControlId(isExpanded ? null : uniqueCtrlKey)}
                >
                  <div style={{ flex: 1, paddingRight: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                      <StatusIcon status={ctrl.overallStatus} size={18} />
                      <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)', fontFamily: 'JetBrains Mono' }}>
                        {ctrl.controlType === 'ai_governance' ? 'AI' : 'DPDP'} CONTROL {ctrl.controlId}
                      </span>
                      <span style={{ fontSize: '0.72rem', padding: '2px 8px', borderRadius: '4px', background: severityBg(ctrl.riskLevel), color: severityColor(ctrl.riskLevel), fontWeight: 700 }}>
                        {ctrl.riskLevel.toUpperCase()} RISK
                      </span>
                      <span style={{ fontSize: '0.72rem', padding: '2px 8px', borderRadius: '4px', background: ctrl.automatedVerdict === 'compliant' ? 'rgba(34,197,94,0.15)' : ctrl.automatedVerdict === 'non_compliant' ? 'rgba(239,68,68,0.15)' : 'rgba(234,179,8,0.15)', color: ctrl.automatedVerdict === 'compliant' ? 'var(--success)' : ctrl.automatedVerdict === 'non_compliant' ? 'var(--danger)' : 'var(--warning)', fontWeight: 700 }}>
                        {ctrl.automatedVerdict.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    <h4 style={{ margin: '0 0 4px', fontSize: '0.95rem', fontWeight: 700 }}>{ctrl.controlTitle}</h4>
                    <div style={{ display: 'flex', gap: '16px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      <span>Tests: {ctrl.summary.total}</span>
                      <span style={{ color: 'var(--success)' }}>✓ {ctrl.summary.passed} passed</span>
                      {ctrl.summary.failed > 0 && <span style={{ color: 'var(--danger)' }}>✗ {ctrl.summary.failed} failed</span>}
                      {ctrl.summary.warnings > 0 && <span style={{ color: 'var(--warning)' }}>⚠ {ctrl.summary.warnings} warnings</span>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <ScoreRing score={ctrl.complianceScore} size={60} />
                    {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </div>
                </div>

                {/* Expanded Test Details */}
                {isExpanded && (
                  <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {ctrl.tests.map((test) => {
                        const testKey = `${uniqueCtrlKey}-${test.testId}`;
                        const testExpanded = expandedTestId === testKey;
                        return (
                          <div key={test.testId} style={{ background: 'var(--bg-input)', borderRadius: '8px', padding: '14px', border: `1px solid ${statusColor(test.status)}30` }}>
                            {/* Test Header */}
                            <div
                              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', cursor: 'pointer' }}
                              onClick={() => setExpandedTestId(testExpanded ? null : testKey)}
                            >
                              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', flex: 1 }}>
                                <div style={{ marginTop: '2px' }}><StatusIcon status={test.status} size={16} /></div>
                                <div>
                                  <div style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '2px' }}>{test.testName}</div>
                                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    {test.category} · {test.durationMs}ms
                                    {test.owaspCategory && <span> · {test.owaspCategory}</span>}
                                    {test.certInReference && <span> · {test.certInReference}</span>}
                                  </div>
                                </div>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '2px 6px', borderRadius: '4px', background: severityBg(test.severity), color: severityColor(test.severity) }}>
                                  {test.severity.toUpperCase()}
                                </span>
                                {testExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                              </div>
                            </div>

                            {/* Test Finding */}
                            <div style={{ marginTop: '8px', fontSize: '0.82rem', color: statusColor(test.status), fontWeight: 600, padding: '6px 10px', background: `${statusColor(test.status)}12`, borderRadius: '6px' }}>
                              {test.finding}
                            </div>

                            {/* Expanded Evidence & Remediation */}
                            {testExpanded && (
                              <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                <div>
                                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
                                    Test Description
                                  </div>
                                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0 }}>{test.description}</p>
                                </div>

                                {test.evidence.length > 0 && (
                                  <div>
                                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '6px' }}>
                                      Technical Evidence
                                    </div>
                                    <div style={{ background: 'var(--bg-card)', borderRadius: '6px', padding: '10px', fontFamily: 'JetBrains Mono', fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                                      {test.evidence.map((ev, i) => (
                                        <div key={i} style={{ marginBottom: '2px' }}>→ {ev}</div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                <div style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: '6px', padding: '10px' }}>
                                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--success)', marginBottom: '4px' }}>
                                    ✓ REMEDIATION / NEXT STEPS
                                  </div>
                                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0 }}>{test.remediation}</p>
                                </div>

                                {test.cveReferences && test.cveReferences.length > 0 && (
                                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    References: {test.cveReferences.join(' · ')}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Next Steps */}
                    {ctrl.nextSteps.length > 0 && (
                      <div style={{ marginTop: '12px', background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: '8px', padding: '12px' }}>
                        <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '6px' }}>
                          📋 RECOMMENDED NEXT STEPS FOR CONTROL {ctrl.controlId}
                        </div>
                        {ctrl.nextSteps.map((step, i) => (
                          <div key={i} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                            {i + 1}. {step}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // ─── Pen Test Tab ─────────────────────────────────────────────────────────

  const renderPenTest = () => {
    if (!report) return null;
    return (
      <div className="fade-in">
        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)' }}>
          <Radar size={18} /> Penetration Testing Results ({report.penTestResults.length} vectors)
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {report.penTestResults.map((pt, i) => (
            <div key={i} className="glass-card" style={{ padding: '16px', borderLeft: `4px solid ${statusColor(pt.status)}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <StatusIcon status={pt.status} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{pt.vector}</div>
                    {pt.cveId && <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'JetBrains Mono' }}>{pt.cveId}</div>}
                  </div>
                </div>
                {pt.cvssScore !== undefined && pt.cvssScore > 0 && (
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, padding: '4px 10px', borderRadius: '6px', background: pt.cvssScore >= 7 ? 'rgba(239,68,68,0.15)' : pt.cvssScore >= 4 ? 'rgba(234,179,8,0.15)' : 'rgba(34,197,94,0.15)', color: pt.cvssScore >= 7 ? 'var(--danger)' : pt.cvssScore >= 4 ? 'var(--warning)' : 'var(--success)' }}>
                    CVSS {pt.cvssScore}
                  </span>
                )}
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '8px' }}>{pt.description}</p>
              <div style={{ fontSize: '0.75rem', fontFamily: 'JetBrains Mono', color: 'var(--text-muted)', background: 'var(--bg-input)', padding: '6px 10px', borderRadius: '6px', marginBottom: '8px' }}>
                Tested: {pt.tested}
              </div>
              <div style={{ fontSize: '0.83rem', fontWeight: 600, color: statusColor(pt.status) }}>
                {pt.finding}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ─── Nmap Tab ─────────────────────────────────────────────────────────────

  const renderNmap = () => {
    if (!report) return null;
    const nmap = report.nmapScanResults;
    return (
      <div className="fade-in">
        <div style={{ display: 'flex', gap: '14px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <div className="glass-card" style={{ padding: '16px', flex: 1, minWidth: '160px', textAlign: 'center', borderTop: `3px solid ${nmap.hostStatus === 'up' ? 'var(--success)' : 'var(--danger)'}` }}>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: nmap.hostStatus === 'up' ? 'var(--success)' : 'var(--danger)', fontFamily: 'Outfit' }}>{nmap.hostStatus.toUpperCase()}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Host Status</div>
          </div>
          <div className="glass-card" style={{ padding: '16px', flex: 1, minWidth: '160px', textAlign: 'center' }}>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--warning)', fontFamily: 'Outfit' }}>{nmap.openPorts.length}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Open Ports</div>
          </div>
          <div className="glass-card" style={{ padding: '16px', flex: 1, minWidth: '160px', textAlign: 'center', borderTop: nmap.riskySvcPorts.length > 0 ? '3px solid var(--danger)' : undefined }}>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: nmap.riskySvcPorts.length > 0 ? 'var(--danger)' : 'var(--success)', fontFamily: 'Outfit' }}>{nmap.riskySvcPorts.length}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>High-Risk Ports</div>
          </div>
          <div className="glass-card" style={{ padding: '16px', flex: 1, minWidth: '160px', textAlign: 'center' }}>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-secondary)', fontFamily: 'Outfit' }}>{nmap.filteredPorts.length}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Filtered Ports</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '18px', marginBottom: '16px' }}>
          <h4 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '14px', display: 'flex', gap: '8px', alignItems: 'center' }}>
            <Terminal size={16} /> Open Ports — Detailed Service Report
          </h4>
          {nmap.openPorts.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--success)', padding: '20px' }}>
              <CheckCircle2 size={32} style={{ margin: '0 auto 8px' }} />
              <div>No open ports detected at {nmap.host}</div>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                    {['Port', 'Service', 'Protocol', 'State', 'Risk', 'Security Notes'].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '8px 10px', fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {nmap.openPorts.map(port => (
                    <tr key={port.port} style={{ borderBottom: '1px solid var(--border-color)', background: port.risk === 'critical' ? 'rgba(239,68,68,0.05)' : port.risk === 'high' ? 'rgba(249,115,22,0.05)' : 'transparent' }}>
                      <td style={{ padding: '10px', fontFamily: 'JetBrains Mono', fontWeight: 700, color: severityColor(port.risk) }}>{port.port}</td>
                      <td style={{ padding: '10px', fontWeight: 600 }}>{port.service}</td>
                      <td style={{ padding: '10px', color: 'var(--text-muted)' }}>{port.protocol.toUpperCase()}</td>
                      <td style={{ padding: '10px' }}>
                        <span style={{ background: 'rgba(34,197,94,0.15)', color: 'var(--success)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 700 }}>OPEN</span>
                      </td>
                      <td style={{ padding: '10px' }}>
                        <span style={{ background: severityBg(port.risk), color: severityColor(port.risk), padding: '2px 8px', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 700 }}>
                          {port.risk.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ padding: '10px', color: 'var(--text-secondary)', maxWidth: '280px' }}>{port.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  };

  // ─── TLS Tab ──────────────────────────────────────────────────────────────

  const renderTLS = () => {
    if (!report) return null;
    const tls = report.tlsAnalysisResult;
    const scoreColor = tls.score === 'A+' || tls.score === 'A' ? 'var(--success)' : tls.score === 'B' ? 'var(--warning)' : 'var(--danger)';
    return (
      <div className="fade-in">
        <div className="glass-card" style={{ padding: '24px', marginBottom: '16px', textAlign: 'center', borderTop: `4px solid ${scoreColor}` }}>
          <div style={{ fontSize: '4rem', fontWeight: 900, color: scoreColor, fontFamily: 'Outfit', lineHeight: 1 }}>{tls.score}</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>SSL Labs-style TLS Grade for {tls.host}:{tls.port}</div>
        </div>

        <div className="grid-4" style={{ marginBottom: '16px' }}>
          {[
            { label: 'Protocol', value: tls.protocol, color: tls.protocol.includes('1.3') || tls.protocol.includes('1.2') ? 'var(--success)' : 'var(--danger)' },
            { label: 'Cert Valid', value: tls.certificateValid ? 'YES' : 'EXPIRED', color: tls.certificateValid ? 'var(--success)' : 'var(--danger)' },
            { label: 'PFS', value: tls.perfectForwardSecrecy ? 'ENABLED' : 'DISABLED', color: tls.perfectForwardSecrecy ? 'var(--success)' : 'var(--danger)' },
            { label: 'HSTS', value: tls.hsts ? 'ENABLED' : 'MISSING', color: tls.hsts ? 'var(--success)' : 'var(--warning)' },
          ].map(item => (
            <div key={item.label} className="glass-card" style={{ padding: '16px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: item.color, fontFamily: 'Outfit' }}>{item.value}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }}>{item.label}</div>
            </div>
          ))}
        </div>

        <div className="glass-card" style={{ padding: '18px', marginBottom: '16px' }}>
          <h4 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '10px' }}>Certificate Details</h4>
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            <div>Issuer: {tls.certificateIssuer}</div>
            <div>Expiry: {tls.certificateExpiry}</div>
            <div>Cipher Suite: {tls.cipherSuite}</div>
          </div>
        </div>

        {tls.vulnerabilities.length > 0 && (
          <div className="glass-card" style={{ padding: '18px', borderLeft: '4px solid var(--danger)' }}>
            <h4 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '10px', color: 'var(--danger)' }}>
              TLS Vulnerabilities ({tls.vulnerabilities.length})
            </h4>
            {tls.vulnerabilities.map((v, i) => (
              <div key={i} style={{ fontSize: '0.82rem', color: 'var(--danger)', marginBottom: '6px', display: 'flex', gap: '8px' }}>
                <XCircle size={14} style={{ flexShrink: 0, marginTop: '2px' }} />
                {v}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // ─── Headers Tab ──────────────────────────────────────────────────────────

  const renderHeaders = () => {
    if (!report) return null;
    const h = report.headerAuditResult;
    return (
      <div className="fade-in">
        <div className="glass-card" style={{ padding: '16px 20px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '3px solid var(--primary)' }}>
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Security Header Grade</div>
            <div style={{ fontSize: '2.5rem', fontWeight: 900, color: h.overallGrade === 'A' ? 'var(--success)' : h.overallGrade === 'B' ? 'var(--warning)' : 'var(--danger)', fontFamily: 'Outfit' }}>{h.overallGrade}</div>
          </div>
          <div style={{ textAlign: 'right', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            <div>{h.headers.filter(hh => hh.present).length}/{h.headers.length} headers present</div>
            <div style={{ color: 'var(--danger)' }}>{h.missingCritical.length} critical missing</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {h.headers.map((hdr) => (
            <div key={hdr.header} className="glass-card" style={{ padding: '14px 18px', borderLeft: `4px solid ${hdr.present ? 'var(--success)' : severityColor(hdr.severity)}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flex: 1 }}>
                  {hdr.present
                    ? <CheckCircle2 size={16} color="var(--success)" />
                    : <XCircle size={16} color={severityColor(hdr.severity)} />
                  }
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.85rem', fontFamily: 'JetBrains Mono' }}>{hdr.header}</div>
                    {hdr.present && hdr.value && (
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px', wordBreak: 'break-all' }}>
                        {hdr.value.slice(0, 100)}{hdr.value.length > 100 ? '...' : ''}
                      </div>
                    )}
                  </div>
                </div>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '2px 6px', borderRadius: '4px', background: hdr.present ? 'rgba(34,197,94,0.15)' : severityBg(hdr.severity), color: hdr.present ? 'var(--success)' : severityColor(hdr.severity), flexShrink: 0, marginLeft: '12px' }}>
                  {hdr.present ? 'PRESENT' : hdr.severity.toUpperCase()}
                </span>
              </div>
              {!hdr.present && (
                <div style={{ marginTop: '8px', fontSize: '0.79rem', color: 'var(--text-secondary)', paddingLeft: '26px' }}>
                  {hdr.recommendation}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ─── Malware Tab ──────────────────────────────────────────────────────────

  const renderMalware = () => {
    if (!report) return null;
    const m = report.malwareCheckResults;
    const repColor = m.reputationScore >= 80 ? 'var(--success)' : m.reputationScore >= 50 ? 'var(--warning)' : 'var(--danger)';
    return (
      <div className="fade-in">
        <div className="glass-card" style={{ padding: '24px', marginBottom: '16px', display: 'flex', gap: '24px', alignItems: 'center', borderTop: `4px solid ${repColor}` }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', fontWeight: 900, color: repColor, fontFamily: 'Outfit' }}>{m.reputationScore}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Reputation Score /100</div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '6px' }}>
              {m.status === 'pass' ? '✓ No malware indicators detected' : m.status === 'warning' ? '⚠ Suspicious patterns detected' : '✗ Malware indicators confirmed'}
            </div>
            <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', margin: '0 0 8px' }}>{m.sandboxBehavior}</p>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Signature matches: {m.signatureMatches} · Checked: {new Date(m.lastChecked).toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {m.threatIndicators.length > 0 ? (
          <div>
            <h4 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '12px', color: 'var(--danger)', display: 'flex', gap: '8px', alignItems: 'center' }}>
              <AlertTriangle size={16} /> Threat Indicators ({m.threatIndicators.length})
            </h4>
            {m.threatIndicators.map((ti, i) => (
              <div key={i} className="glass-card" style={{ padding: '16px', marginBottom: '10px', borderLeft: '4px solid var(--danger)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontWeight: 700, color: 'var(--danger)', fontSize: '0.88rem' }}>{ti.type}</span>
                  <span style={{ fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px', background: severityBg(ti.severity), color: severityColor(ti.severity), fontWeight: 700 }}>
                    {ti.severity.toUpperCase()}
                  </span>
                </div>
                <div style={{ fontFamily: 'JetBrains Mono', fontSize: '0.78rem', color: 'var(--warning)', marginBottom: '4px' }}>{ti.indicator}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{ti.description}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }}>Source: {ti.source}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-card" style={{ padding: '30px', textAlign: 'center', background: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.2)' }}>
            <CheckCircle2 size={40} color="var(--success)" style={{ margin: '0 auto 12px' }} />
            <h4 style={{ fontWeight: 700, color: 'var(--success)', marginBottom: '6px' }}>No Threat Indicators Detected</h4>
            <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', margin: 0 }}>
              No webshells, drive-by download scripts, or cryptojacking code detected during behavioral analysis.
            </p>
          </div>
        )}
      </div>
    );
  };

  // ─── Vuln Tab ─────────────────────────────────────────────────────────────

  const renderVuln = () => {
    if (!report) return null;
    const vulns = report.vulnerabilityResults;
    const detected = vulns.filter(v => v.status === 'detected');
    return (
      <div className="fade-in">
        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
          <div className="glass-card" style={{ padding: '16px', flex: 1, textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--danger)', fontFamily: 'Outfit' }}>{detected.length}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Detected</div>
          </div>
          <div className="glass-card" style={{ padding: '16px', flex: 1, textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--success)', fontFamily: 'Outfit' }}>{vulns.length - detected.length}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Clear</div>
          </div>
          <div className="glass-card" style={{ padding: '16px', flex: 1, textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--warning)', fontFamily: 'Outfit' }}>
              {detected.length > 0 ? Math.max(...detected.map(v => v.cvssScore)).toFixed(1) : '0.0'}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Max CVSS</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {vulns.map((vuln) => (
            <div key={vuln.id} className="glass-card" style={{ padding: '16px', borderLeft: `4px solid ${vuln.status === 'detected' ? severityColor(vuln.severity) : 'var(--success)'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '4px' }}>
                    {vuln.status === 'detected' ? <XCircle size={16} color={severityColor(vuln.severity)} /> : <CheckCircle2 size={16} color="var(--success)" />}
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{vuln.name}</span>
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'JetBrains Mono' }}>
                    {vuln.cveId} · CVSS {vuln.cvssScore} · Affects: {vuln.affected}
                  </div>
                </div>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '3px 8px', borderRadius: '6px', background: vuln.status === 'detected' ? severityBg(vuln.severity) : 'rgba(34,197,94,0.15)', color: vuln.status === 'detected' ? severityColor(vuln.severity) : 'var(--success)', flexShrink: 0, marginLeft: '12px' }}>
                  {vuln.status === 'detected' ? '⚠ VULNERABLE' : '✓ NOT DETECTED'}
                </span>
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: vuln.status === 'detected' ? '8px' : '0' }}>{vuln.description}</p>
              {vuln.status === 'detected' && (
                <div style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '6px', padding: '8px 12px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  <strong style={{ color: 'var(--success)' }}>Remediation:</strong> {vuln.remediation}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ─── Tab Content Router ────────────────────────────────────────────────────

  const renderTabContent = () => {
    if (!report) return null;
    if (activeTab === 'overview') return renderOverview();
    if (activeTab === 'controls') return renderControls();
    if (activeTab === 'pentest') return renderPenTest();
    if (activeTab === 'nmap') return renderNmap();
    if (activeTab === 'tls') return renderTLS();
    if (activeTab === 'headers') return renderHeaders();
    if (activeTab === 'malware') return renderMalware();
    if (activeTab === 'vuln') return renderVuln();
    return null;
  };

  const tabs: Array<{ id: typeof activeTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Overview', icon: <Eye size={14} /> },
    { id: 'controls', label: 'Per-Control Tests', icon: <Activity size={14} /> },
    { id: 'nmap', label: 'Port Scan', icon: <Network size={14} /> },
    { id: 'tls', label: 'TLS/SSL', icon: <Lock size={14} /> },
    { id: 'headers', label: 'Headers', icon: <Shield size={14} /> },
    { id: 'vuln', label: 'Vulnerabilities', icon: <Bug size={14} /> },
    { id: 'pentest', label: 'Pen Test', icon: <Radar size={14} /> },
    { id: 'malware', label: 'Malware', icon: <FileWarning size={14} /> },
  ];

  // ─── MAIN RENDER ──────────────────────────────────────────────────────────

  return (
    <div style={{ padding: '0', maxWidth: '100%' }} ref={reportRef}>
      {/* Page Header */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '8px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'linear-gradient(135deg, #ef4444 0%, #7c3aed 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 20px rgba(239,68,68,0.3)' }}>
            <ShieldAlert size={26} color="#fff" />
          </div>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0 }}>DPDP Cybersecurity Testing Lab</h1>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '2px 0 0' }}>
              Automated security tests — per checklist control · Port scan · Pentest · Vulnerability assessment · Malware check · TLS analysis
            </p>
          </div>
        </div>
      </div>

      {/* SCAN CONFIGURATION */}
      <div className="glass-card" style={{ padding: '20px', marginBottom: '20px', border: '1px solid var(--border-glow)' }}>
        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '16px', display: 'flex', gap: '8px', alignItems: 'center' }}>
          <Terminal size={16} color="var(--primary)" /> Configure & Run Security Scan
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '14px', alignItems: 'flex-end', marginBottom: '16px' }}>
          <div>
            <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>
              Target URL (Your Organization's Application/API)
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Globe size={18} style={{ color: 'var(--text-muted)', marginTop: '10px', flexShrink: 0 }} />
              <input
                type="url"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="https://yourapp.example.com or http://localhost:5000"
                style={{
                  flex: 1,
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  padding: '10px 14px',
                  color: 'var(--text-primary)',
                  fontSize: '0.9rem',
                  fontFamily: 'JetBrains Mono',
                  outline: 'none',
                }}
                disabled={isScanning}
              />
            </div>
          </div>
          <div>
            <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>
              Checklist Scope
            </label>
            <div style={{ display: 'flex', gap: '6px' }}>
              {[
                { val: 'dpdp', label: 'DPDP Act' },
                { val: 'ai_governance', label: 'AI Governance' },
                { val: 'full', label: 'Full (Both)' },
              ].map(opt => (
                <button
                  key={opt.val}
                  className={`btn btn-sm ${scanScope === opt.val ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setScanScope(opt.val as typeof scanScope)}
                  disabled={isScanning}
                  style={{ fontSize: '0.8rem' }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tool Info */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
          {[
            { icon: <Wifi size={13} />, label: 'Nmap Port Scan' },
            { icon: <Lock size={13} />, label: 'TLS/SSL Analysis' },
            { icon: <Shield size={13} />, label: 'OWASP Header Audit' },
            { icon: <Bug size={13} />, label: 'Vulnerability Assessment' },
            { icon: <Radar size={13} />, label: 'Penetration Tests' },
            { icon: <FileWarning size={13} />, label: 'Malware Detection' },
            { icon: <Database size={13} />, label: 'Per-Control Tests' },
          ].map(t => (
            <div key={t.label} style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.25)', borderRadius: '20px', padding: '3px 10px', fontSize: '0.72rem', color: 'var(--primary)', fontWeight: 600 }}>
              {t.icon}{t.label}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <button
            className="btn btn-primary"
            onClick={handleStartScan}
            disabled={isScanning}
            style={{ background: 'linear-gradient(135deg, #ef4444 0%, #7c3aed 100%)', boxShadow: '0 4px 14px rgba(239,68,68,0.35)', padding: '10px 22px', fontWeight: 700 }}
          >
            {isScanning
              ? <><RefreshCw size={16} className="spin" /> Scanning...</>
              : <><Play size={16} /> Run Full Security Scan ({controlsToScan.length} controls)</>
            }
          </button>
          {report && (
            <>
              <button className="btn btn-secondary" onClick={handlePrint} style={{ padding: '10px 18px' }}>
                <Printer size={16} /> Print Report
              </button>
              <button className="btn btn-outline" onClick={handleExportJSON} style={{ padding: '10px 18px' }}>
                <Download size={16} /> Export JSON
              </button>
            </>
          )}
        </div>

        {/* Disclaimer */}
        <div style={{ marginTop: '12px', fontSize: '0.72rem', color: 'var(--text-muted)', background: 'rgba(234,179,8,0.08)', border: '1px solid rgba(234,179,8,0.2)', borderRadius: '6px', padding: '8px 12px' }}>
          ⚠ <strong>Authorization Required:</strong> Only scan systems you own or have explicit written authorization to test. These tests perform passive HTTP probes and TCP port checks. Results require qualified security professional review before regulatory submission.
        </div>
      </div>

      {/* Error */}
      {scanError && (
        <div className="glass-card" style={{ padding: '16px 20px', marginBottom: '20px', borderLeft: '4px solid var(--danger)', background: 'rgba(239,68,68,0.08)' }}>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
            <X size={18} color="var(--danger)" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <div style={{ fontWeight: 700, color: 'var(--danger)', marginBottom: '4px' }}>Scan Error</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{scanError}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                Ensure the backend API is reachable and the target URL is accessible from the server.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SCANNING PROGRESS */}
      {isScanning && (
        <div className="glass-card" style={{ padding: '28px 24px', marginBottom: '20px', textAlign: 'center', background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.3)' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🛡️</div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '6px' }}>Security Scan in Progress</h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--primary)', fontWeight: 500, marginBottom: '20px' }}>
            {currentStage}
            {currentControlId && <span style={{ color: 'var(--text-muted)' }}> — Control {currentControlId}</span>}
          </p>

          {/* Stage Indicators */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '20px' }}>
            {SCAN_STAGES.map((stage, i) => {
              const stageProgress = ((i + 1) / SCAN_STAGES.length) * 100;
              const done = scanProgress >= stageProgress;
              const active = !done && scanProgress >= (i / SCAN_STAGES.length) * 100;
              return (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', opacity: done ? 1 : active ? 0.8 : 0.35 }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: done ? 'var(--success)' : active ? 'var(--primary)' : 'var(--bg-input)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: done || active ? '#fff' : 'var(--text-muted)', transition: 'all 0.3s' }}>
                    {done ? <CheckCircle2 size={18} /> : stage.icon}
                  </div>
                  <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', maxWidth: '70px', textAlign: 'center', lineHeight: 1.2 }}>
                    {stage.label.split(' ').slice(0, 3).join(' ')}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Progress Bar */}
          <div style={{ width: '100%', maxWidth: '600px', height: '10px', background: 'var(--bg-card)', borderRadius: '5px', margin: '0 auto', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${scanProgress}%`, background: 'linear-gradient(90deg, #ef4444 0%, #7c3aed 100%)', transition: 'width 0.4s ease-out', borderRadius: '5px' }} />
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '8px' }}>{scanProgress}% Complete — {controlsToScan.length} controls queued</div>
        </div>
      )}

      {/* RESULTS */}
      {report && !isScanning && (
        <div className="fade-in">
          {/* Result Header */}
          <div className="glass-card" style={{ padding: '16px 20px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', borderTop: '3px solid var(--primary)' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                <ShieldCheck size={22} color="var(--primary)" />
                <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>Scan Report: {report.scanId}</h2>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Target: <code>{report.targetUrl}</code> · Completed: {new Date(report.scanCompleted).toLocaleString('en-IN')} · Duration: {report.totalDurationMs < 1000 ? `${report.totalDurationMs}ms` : `${(report.totalDurationMs / 1000).toFixed(1)}s`}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <div style={{ textAlign: 'center', background: report.overallComplianceScore >= 75 ? 'rgba(34,197,94,0.15)' : report.overallComplianceScore >= 50 ? 'rgba(234,179,8,0.15)' : 'rgba(239,68,68,0.15)', padding: '8px 16px', borderRadius: '8px' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: report.overallComplianceScore >= 75 ? 'var(--success)' : report.overallComplianceScore >= 50 ? 'var(--warning)' : 'var(--danger)', fontFamily: 'Outfit' }}>
                  {report.overallComplianceScore}%
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Compliance Score</div>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '20px', background: 'var(--bg-input)', padding: '4px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
            {tabs.map(tab => (
              <button
                key={tab.id}
                className={`btn btn-sm ${activeTab === tab.id ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setActiveTab(tab.id)}
                style={{ fontSize: '0.78rem', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '5px', border: 'none' }}
              >
                {tab.icon}
                {tab.label}
                {/* Badge */}
                {tab.id === 'controls' && report.controlResults.filter(c => c.overallStatus === 'fail').length > 0 && (
                  <span style={{ background: 'var(--danger)', color: '#fff', borderRadius: '10px', padding: '1px 5px', fontSize: '0.65rem', marginLeft: '2px' }}>
                    {report.controlResults.filter(c => c.overallStatus === 'fail').length}
                  </span>
                )}
                {tab.id === 'vuln' && report.vulnerabilityResults.filter(v => v.status === 'detected').length > 0 && (
                  <span style={{ background: 'var(--danger)', color: '#fff', borderRadius: '10px', padding: '1px 5px', fontSize: '0.65rem', marginLeft: '2px' }}>
                    {report.vulnerabilityResults.filter(v => v.status === 'detected').length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {renderTabContent()}

          {/* Footer Disclaimer */}
          <div style={{ marginTop: '24px', padding: '14px 18px', background: 'rgba(234,179,8,0.06)', border: '1px solid rgba(234,179,8,0.2)', borderRadius: '8px', fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
            <strong style={{ color: 'var(--warning)' }}>Disclaimer:</strong> This automated security scan report is generated by PrivacyGuard's cybersecurity engine for DPDP Act compliance assessment purposes. All test methods are passive and non-destructive (read-only HTTP probes and TCP connection tests). This report does not constitute a formal Vulnerability Assessment and Penetration Testing (VAPT) report under CERT-In guidelines, which requires a licensed security auditor. For statutory compliance, engage an empaneled CERT-In security auditor to conduct an authorized VAPT. Report generated: {new Date(report.scanCompleted).toLocaleString('en-IN')}.
          </div>
        </div>
      )}

      {/* Empty State */}
      {!report && !isScanning && !scanError && (
        <div className="glass-card" style={{ padding: '48px 24px', textAlign: 'center' }}>
          <div style={{ fontSize: '4rem', marginBottom: '16px' }}>🛡️</div>
          <h3 style={{ fontWeight: 700, fontSize: '1.15rem', marginBottom: '8px' }}>Ready to Perform DPDP Security Assessment</h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', maxWidth: '520px', margin: '0 auto 20px', lineHeight: 1.6 }}>
            Configure your target URL above and click <strong>Run Full Security Scan</strong>. The engine will automatically perform 7 categories of security tests — one per DPDP checklist control — and generate a comprehensive report with findings, severity ratings, and remediation steps.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px' }}>
            {SCAN_STAGES.map((stage, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--bg-input)', padding: '8px 14px', borderRadius: '20px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {stage.icon} {stage.label}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

