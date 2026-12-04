export type ChecklistType = 'dpdp' | 'ai_governance';
export type ControlStatus = 'yes' | 'in_progress' | 'no' | 'na' | 'needs_review';
export type Difficulty = 'low' | 'medium' | 'high';
export type RiskLevel = 'critical' | 'high' | 'medium' | 'low';
export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';
export type TestStatus = 'pass' | 'fail' | 'warning' | 'info' | 'error';
export type SeverityLevel = 'critical' | 'high' | 'medium' | 'low' | 'info';

// ─── Cybersecurity Scan Types ─────────────────────────────────────────────────

export interface CyberTestResult {
  testId: string;
  testName: string;
  category: string;
  description: string;
  status: TestStatus;
  severity: SeverityLevel;
  finding: string;
  evidence: string[];
  remediation: string;
  cveReferences?: string[];
  owaspCategory?: string;
  certInReference?: string;
  durationMs: number;
}

export interface ControlScanResult {
  controlId: string;
  controlType?: 'dpdp' | 'ai_governance';
  controlTitle: string;
  scanStarted: string;
  scanCompleted: string;
  overallStatus: TestStatus;
  tests: CyberTestResult[];
  summary: { total: number; passed: number; failed: number; warnings: number; errors: number };
  complianceScore: number;
  riskLevel: SeverityLevel;
  automatedVerdict: 'compliant' | 'non_compliant' | 'partially_compliant' | 'requires_manual_review';
  nextSteps: string[];
}

export interface PortInfo {
  port: number;
  protocol: string;
  service: string;
  state: 'open' | 'closed' | 'filtered';
  version?: string;
  risk: SeverityLevel;
  notes: string;
}

export interface NmapScanResult {
  host: string;
  scanTime: string;
  openPorts: PortInfo[];
  filteredPorts: number[];
  closedPorts: number;
  hostStatus: 'up' | 'down' | 'unknown';
  osDetection: string;
  riskySvcPorts: PortInfo[];
}

export interface PenTestResult {
  vector: string;
  description: string;
  tested: string;
  status: TestStatus;
  finding: string;
  cvssScore?: number;
  cveId?: string;
}

export interface VulnerabilityResult {
  id: string;
  name: string;
  severity: SeverityLevel;
  cvssScore: number;
  cveId?: string;
  description: string;
  affected: string;
  status: 'detected' | 'not_detected' | 'unknown';
  remediation: string;
}

export interface MalwareCheckResult {
  status: TestStatus;
  threatIndicators: Array<{
    type: string;
    indicator: string;
    source: string;
    severity: SeverityLevel;
    description: string;
  }>;
  reputationScore: number;
  sandboxBehavior: string;
  signatureMatches: number;
  lastChecked: string;
}

export interface TLSAnalysisResult {
  host: string;
  port: number;
  status: TestStatus;
  protocol: string;
  cipherSuite: string;
  certificateValid: boolean;
  certificateExpiry: string;
  certificateIssuer: string;
  vulnerabilities: string[];
  score: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F' | 'Unknown';
  hsts: boolean;
  ocspStapling: boolean;
  perfectForwardSecrecy: boolean;
}

export interface SecurityHeaderAuditResult {
  url: string;
  status: TestStatus;
  headers: Array<{
    header: string;
    present: boolean;
    value?: string;
    recommendation: string;
    severity: SeverityLevel;
  }>;
  missingCritical: string[];
  overallGrade: 'A' | 'B' | 'C' | 'D' | 'F';
}

export interface TargetReconSummary {
  reachable: boolean;
  finalUrl: string;
  httpStatus: number;
  responseTimeMs: number;
  contentType: string;
  serverStack: string;
  resolvedIps: string[];
  reverseHostnames: string[];
  mxRecords: string[];
  hasSpf: boolean;
  hasDmarc: boolean;
  redirectedToHttps: boolean;
  discoveredEndpoints: Array<{ path: string; statusCode: number; contentType: string }>;
  externalDomains: string[];
  isApiOnly: boolean;
  isLocalTarget: boolean;
}

export interface FullScanReport {
  scanId: string;
  organizationId: string;
  organizationName: string;
  targetHost: string;
  targetUrl: string;
  scanType: 'dpdp' | 'ai_governance' | 'full';
  scanStarted: string;
  scanCompleted: string;
  totalDurationMs: number;
  controlResults: ControlScanResult[];
  overallComplianceScore: number;
  criticalFindings: CyberTestResult[];
  highFindings: CyberTestResult[];
  executiveSummary: string;
  penTestResults: PenTestResult[];
  nmapScanResults: NmapScanResult;
  vulnerabilityResults: VulnerabilityResult[];
  malwareCheckResults: MalwareCheckResult;
  tlsAnalysisResult: TLSAnalysisResult;
  headerAuditResult: SecurityHeaderAuditResult;
  reconSummary?: TargetReconSummary;
}

export interface LegalRef {
  title: string;
  sourceUrl?: string;
  section?: string;
  type: string;
}

export interface IndustryNote {
  industry: string;
  note: string;
}

export interface ChecklistControlItem {
  id: string;
  controlId: string;
  type: ChecklistType;
  categoryNumber: number;
  categoryName: string;
  itemNumber: string;
  title: string;
  explanation: string;
  whyItMatters: string;
  legalBasis: string;
  realWorldExample: string;
  industryNotes?: IndustryNote[];
  implementationSteps: string[];
  evidenceExpected: string[];
  technicalControls: string[];
  suggestedPolicies: string[];
  suggestedDepartment: string;
  suggestedOwner: string;
  difficulty: Difficulty;
  riskIfMissing: string;
  correctiveActions: string[];
  completionCriteria: string;
  reviewFrequency: string;
  legalRefs?: LegalRef[];
  weight: number;
  status: ControlStatus;
  comments?: string;
  targetDate?: string;
  applicability?: string;
}

export interface OrganizationProfile {
  id: string;
  name: string;
  industry: string;
  size: string;
  employeeCount: number;
  locations: string[];
  operatingJurisdictions: string[];
  personalDataTypes: string[];
  processesChildrenData: boolean;
  usesAISystems: boolean;
  usesVendors: boolean;
  dataFiduciaryRole: string;
  assessmentScope: string;
  businessUnits: string[];
}

export interface AssessmentItem {
  id: string;
  name: string;
  type: ChecklistType | 'combined';
  scope: string;
  status: 'active' | 'draft' | 'completed';
  period: {
    startDate: string;
    endDate: string;
  };
  totalControls: number;
  implementedCount: number;
  inProgressCount: number;
  notImplementedCount: number;
  naCount: number;
  readinessScore: number;
}

export interface RiskFindingItem {
  id: string;
  controlId: string;
  title: string;
  category: string;
  likelihood: number; // 1-5
  impact: number; // 1-5
  severity: RiskLevel;
  inherentRisk: string;
  residualRisk: string;
  existingControls: string;
  mitigationPlan: string;
  owner: string;
  dueDate: string;
  status: 'open' | 'in_progress' | 'mitigated';
}

export interface RemediationTaskItem {
  id: string;
  title: string;
  controlId: string;
  priority: RiskLevel;
  status: TaskStatus;
  department: string;
  assignedTo: string;
  dueDate: string;
  estimatedHours: number;
  description: string;
}

export interface EvidenceItem {
  id: string;
  title: string;
  filename: string;
  category: string;
  linkedControlId: string;
  uploadDate: string;
  fileSize: string;
  uploadedBy: string;
  status: 'approved' | 'pending_review' | 'rejected';
  tags: string[];
}

export interface LegalReferenceItem {
  id: string;
  title: string;
  shortTitle: string;
  documentType: string;
  jurisdiction: string;
  sourceUrl: string;
  status: string;
  provisions: string[];
  relatedControlIds: string[];
  category: 'dpdp' | 'ai_governance' | 'cybersecurity';
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  timestamp: string;
  suggestions?: string[];
}

// ─── Private Network & Threat Defense Hub Types ─────────────────────────────

export interface NetworkDevice {
  id: string;
  name: string;
  ip: string;
  mac: string;
  vendor: string;
  deviceType: 'server' | 'workstation' | 'desktop' | 'laptop' | 'mobile' | 'iot' | 'network' | 'printer';
  os: string;
  connectionType: 'ethernet' | 'wifi_6' | 'vpn' | '5g_backup';
  vlan: string;
  assignedUser: string;
  status: 'clean' | 'warning' | 'compromised' | 'quarantined';
  bandwidthUsage: string;
  openPorts: PortInfo[];
  vulnerabilities: Array<{
    cve: string;
    name: string;
    severity: SeverityLevel;
    cvss: number;
    description: string;
    remediation: string;
  }>;
  lastSeen: string;
  dpiThreatCount: number;
  isCriticalAsset: boolean;
  isolationTimestamp?: string;
  isolationReason?: string;
  edrStatus?: 'active' | 'passive' | 'warning' | 'unsupported';
  edrShieldType?: string;
  threatScore?: number;
  threatSummary?: string;
  lastAuditTimestamp?: string;
  threatChecks?: Array<{
    checkName: string;
    category: 'process' | 'port' | 'network' | 'malware' | 'privacy';
    status: 'pass' | 'warning' | 'fail';
    detail: string;
  }>;
}

export interface WebThreatEvent {
  id: string;
  timestamp: string;
  deviceId: string;
  deviceName: string;
  deviceIp: string;
  user: string;
  urlOrDomain: string;
  category: 'phishing' | 'c2_beacon' | 'malware_distribution' | 'cryptojacking' | 'unauthorized_p2p' | 'shadow_it' | 'data_exfiltration';
  severity: SeverityLevel;
  actionTaken: 'blocked_by_dns_sinkhole' | 'quarantined' | 'dropped_by_firewall' | 'alert_only';
  threatDetails: string;
  blocked: boolean;
  destinationIp: string;
  dpdpImplication: string;
}

export interface AppThreatEvent {
  id: string;
  timestamp: string;
  deviceId: string;
  deviceName: string;
  deviceIp: string;
  user: string;
  appName: string;
  processName: string;
  hash: string;
  threatType: 'ransomware_canary' | 'keylogger' | 'unauthorized_rat' | 'privilege_escalation' | 'reverse_shell' | 'adware';
  severity: SeverityLevel;
  actionTaken: 'process_killed' | 'binary_quarantined' | 'host_isolated' | 'monitoring';
  status: 'mitigated' | 'active_threat' | 'investigating';
  details: string;
}

export interface ActiveIncident {
  id: string;
  timestamp: string;
  attackType: 'ransomware_lateral_spread' | 'arp_cache_poisoning' | 'dns_data_exfiltration' | 'brute_force_rdp' | 'port_sweep_recon' | 'zero_day_exploit';
  severity: 'critical' | 'high' | 'medium';
  sourceIp: string;
  targetDeviceIds: string[];
  targetIps: string[];
  status: 'active' | 'mitigated' | 'quarantined';
  description: string;
  remediationAction: string;
  certInReportable: boolean;
  mitreTactic: string;
}

export interface NetworkSubnetDetails {
  subnet: string;
  gateway: string;
  dnsServer: string;
  dhcpRange: string;
  totalDevices: number;
  onlineDevices: number;
  quarantinedDevices: number;
  compromisedDevices: number;
  warningDevices: number;
  devices: NetworkDevice[];
}

// ─── DPDP Statutory Auditor Types ──────────────────────────────────────────

export interface DPDPAuditFinding {
  id: string;
  section: string;
  ruleTitle: string;
  statutoryReference: string;
  category: 'Notice & Consent' | 'Security Safeguards' | 'Breach Notification' | 'Children Privacy' | 'Data Principal Rights' | 'SDF Obligations' | 'Cross-Border';
  status: 'conformant' | 'minor_non_conformity' | 'critical_non_conformity';
  severity: 'low' | 'medium' | 'high' | 'critical';
  maxPenaltyCrores: number;
  findingDetail: string;
  technicalEvidence: string[];
  remediationAction: string;
  statutoryDeadlineDays: number;
}

export interface DPDPAuditDossier {
  auditId: string;
  auditTimestamp: string;
  auditorInfo: {
    auditorName: string;
    designation: string;
    certification: string;
    boardEmpanelment: string;
  };
  organization: {
    name: string;
    fiduciaryRole: 'Data Fiduciary' | 'Significant Data Fiduciary (SDF)' | 'Data Processor';
    industry: string;
    jurisdiction: string;
  };
  executiveSummary: string;
  overallComplianceScore: number;
  conformityLevel: 'Level 3 - Fully Conformant (Certified)' | 'Level 2 - Minor Non-Conformities (Conditional)' | 'Level 1 - Critical Non-Conformity (Statutory Breach Risk)';
  penaltyExposure: {
    maxStatutoryLiabilityCrores: number;
    estimatedRiskBand: 'Low (< ₹5 Cr)' | 'Moderate (₹5 - 50 Cr)' | 'Severe (₹50 - 250 Cr)';
    breakdown: Array<{ section: string; riskCrores: number; reason: string }>;
  };
  statutoryChapterResults: Array<{
    chapter: string;
    sections: string;
    score: number;
    status: 'pass' | 'warning' | 'fail';
    totalControls: number;
    conformantControls: number;
  }>;
  findings: DPDPAuditFinding[];
  technicalAssessmentSummary: {
    networkSec85Status: string;
    databasesExposedCount: number;
    unencryptedEndpointsCount: number;
    certIn6HourReadiness: boolean;
    tls13Active: boolean;
    microSegmentationActive: boolean;
  };
  correctiveActionPlan: Array<{
    priority: 'Immediate (7 Days)' | 'High (30 Days)' | 'Medium (60 Days)';
    action: string;
    statutorySection: string;
    owner: string;
  }>;
  certificate: {
    certificateNumber: string;
    issuedDate: string;
    validUntil: string;
    officialStamp: string;
    digitalSignature: string;
    verificationUrl: string;
  };
}
