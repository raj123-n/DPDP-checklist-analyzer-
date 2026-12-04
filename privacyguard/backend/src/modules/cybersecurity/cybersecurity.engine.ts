/**
 * PrivacyGuard — Live Real-World Cybersecurity & DPDP Testing Engine
 * Performs real network, DNS, TLS, HTTP, OWASP vulnerability, penetration,
 * malware/secret-leakage, and 1:1 per-control technical security analysis
 * aligned to India's DPDP Act, 2023, CERT-In Directions, and OWASP / ISO 27001.
 */

import https from 'https';
import http from 'http';
import net from 'net';
import tls from 'tls';
import dns from 'dns';
import { URL } from 'url';

const dnsPromises = dns.promises;

export type TestStatus = 'pass' | 'fail' | 'warning' | 'info' | 'error';
export type SeverityLevel = 'critical' | 'high' | 'medium' | 'low' | 'info';

export interface TestResult {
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
  rawData?: Record<string, unknown>;
  durationMs: number;
}

export interface ControlScanResult {
  controlId: string;
  controlType?: 'dpdp' | 'ai_governance';
  controlTitle: string;
  scanStarted: string;
  scanCompleted: string;
  overallStatus: TestStatus;
  tests: TestResult[];
  summary: {
    total: number;
    passed: number;
    failed: number;
    warnings: number;
    errors: number;
  };
  complianceScore: number;
  riskLevel: SeverityLevel;
  automatedVerdict: 'compliant' | 'non_compliant' | 'partially_compliant' | 'requires_manual_review';
  nextSteps: string[];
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
  criticalFindings: TestResult[];
  highFindings: TestResult[];
  executiveSummary: string;
  penTestResults: PenTestResult[];
  nmapScanResults: NmapScanResult;
  vulnerabilityResults: VulnerabilityResult[];
  malwareCheckResults: MalwareCheckResult;
  tlsAnalysisResult: TLSAnalysisResult;
  headerAuditResult: SecurityHeaderAuditResult;
  reconSummary?: TargetReconSummary;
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

export interface PortInfo {
  port: number;
  protocol: string;
  service: string;
  state: 'open' | 'closed' | 'filtered';
  version?: string;
  risk: SeverityLevel;
  notes: string;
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
  threatIndicators: ThreatIndicator[];
  reputationScore: number;
  sandboxBehavior: string;
  signatureMatches: number;
  lastChecked: string;
}

export interface ThreatIndicator {
  type: string;
  indicator: string;
  source: string;
  severity: SeverityLevel;
  description: string;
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
  headers: HeaderCheckResult[];
  missingCritical: string[];
  overallGrade: 'A' | 'B' | 'C' | 'D' | 'F';
}

export interface HeaderCheckResult {
  header: string;
  present: boolean;
  value?: string;
  recommendation: string;
  severity: SeverityLevel;
}

interface HttpResponse {
  statusCode: number;
  headers: Record<string, string | string[]>;
  body: string;
  finalUrl: string;
  ttfbMs: number;
  redirectChain: string[];
  error?: string;
}

interface TargetIntel {
  baseUrl: string;
  parsedUrl: URL;
  host: string;
  isLocalTarget: boolean;
  isHttpsTarget: boolean;
  homeRes: HttpResponse;
  optionsRes: HttpResponse;
  recon: TargetReconSummary;
  pathProbes: Record<string, HttpResponse>;
  nmapResult: NmapScanResult;
  tlsResult: TLSAnalysisResult;
  headerResult: SecurityHeaderAuditResult;
  vulnResults: VulnerabilityResult[];
  penTestResults: PenTestResult[];
  malwareResults: MalwareCheckResult;
}

// ─────────────────────────────────────────────────────────────────────────────
// UTILITIES
// ─────────────────────────────────────────────────────────────────────────────
async function timed<T>(fn: () => Promise<T>): Promise<{ result: T; durationMs: number }> {
  const start = Date.now();
  const result = await fn();
  return { result, durationMs: Math.max(1, Date.now() - start) };
}

function headerStr(headers: Record<string, string | string[]>, key: string): string {
  const val = headers[key.toLowerCase()];
  if (Array.isArray(val)) return val.join('; ');
  return val ? String(val) : '';
}

function isLocalHostname(host: string): boolean {
  const h = host.toLowerCase();
  return h === 'localhost' || h === '127.0.0.1' || h === '::1' || h.endsWith('.local');
}

function httpRequest(
  urlStr: string,
  options: {
    method?: string;
    timeoutMs?: number;
    headers?: Record<string, string>;
    body?: string;
    followRedirects?: boolean;
    maxRedirects?: number;
  } = {}
): Promise<HttpResponse> {
  const {
    method = 'GET',
    timeoutMs = 5000,
    headers = {},
    body,
    followRedirects = false,
    maxRedirects = 3,
  } = options;

  const execSingle = (currentUrl: string, chain: string[], hopsLeft: number): Promise<HttpResponse> =>
    new Promise((resolve) => {
      const start = Date.now();
      try {
        const parsed = new URL(currentUrl);
        const lib = parsed.protocol === 'https:' ? https : http;
        const reqHeaders: Record<string, string> = {
          'User-Agent': 'PrivacyGuard-SecurityScanner/2.0 (DPDP Statutory Audit)',
          Accept: 'text/html,application/json,*/*;q=0.8',
          ...headers,
        };
        if (body && !reqHeaders['Content-Length']) {
          reqHeaders['Content-Length'] = String(Buffer.byteLength(body));
        }

        const req = lib.request(
          {
            hostname: parsed.hostname,
            port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
            path: `${parsed.pathname}${parsed.search}`,
            method,
            timeout: timeoutMs,
            rejectUnauthorized: false,
            headers: reqHeaders,
          },
          (res) => {
            const status = res.statusCode || 0;
            const loc = res.headers['location'];
            if (followRedirects && hopsLeft > 0 && status >= 301 && status <= 308 && loc) {
              res.resume();
              let nextUrl = currentUrl;
              try {
                nextUrl = new URL(String(loc), currentUrl).toString();
              } catch {
                nextUrl = String(loc);
              }
              chain.push(`${status} -> ${nextUrl}`);
              resolve(execSingle(nextUrl, chain, hopsLeft - 1));
              return;
            }

            const chunks: Buffer[] = [];
            let received = 0;
            const maxBytes = 64 * 1024;
            res.on('data', (chunk: Buffer) => {
              if (received < maxBytes) {
                chunks.push(chunk);
                received += chunk.length;
              }
            });
            res.on('end', () => {
              resolve({
                statusCode: status,
                headers: res.headers as Record<string, string | string[]>,
                body: Buffer.concat(chunks).toString('utf8').slice(0, maxBytes),
                finalUrl: currentUrl,
                ttfbMs: Date.now() - start,
                redirectChain: chain,
              });
            });
          }
        );

        req.on('timeout', () => {
          req.destroy();
          resolve({
            statusCode: 0,
            headers: {},
            body: '',
            finalUrl: currentUrl,
            ttfbMs: Date.now() - start,
            redirectChain: chain,
            error: 'Request timed out',
          });
        });

        req.on('error', (err) => {
          resolve({
            statusCode: 0,
            headers: {},
            body: '',
            finalUrl: currentUrl,
            ttfbMs: Date.now() - start,
            redirectChain: chain,
            error: err.message,
          });
        });

        if (body) req.write(body);
        req.end();
      } catch (err) {
        resolve({
          statusCode: 0,
          headers: {},
          body: '',
          finalUrl: currentUrl,
          ttfbMs: Date.now() - start,
          redirectChain: chain,
          error: String(err),
        });
      }
    });

  return execSingle(urlStr, [], maxRedirects);
}

// ─────────────────────────────────────────────────────────────────────────────
// TCP PORT PROBE + BANNER GRABBING
// ─────────────────────────────────────────────────────────────────────────────
function probeTcpPort(
  host: string,
  port: number,
  timeoutMs = 1500
): Promise<{ state: 'open' | 'closed' | 'filtered'; banner?: string }> {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let settled = false;
    let banner = '';

    const settle = (state: 'open' | 'closed' | 'filtered') => {
      if (!settled) {
        settled = true;
        socket.destroy();
        resolve({ state, banner: banner.trim() || undefined });
      }
    };

    socket.setTimeout(timeoutMs);
    socket.on('connect', () => {
      // Wait briefly on banner-sending services (SSH/FTP/SMTP), otherwise resolve open immediately
      if ([21, 22, 25, 110, 143].includes(port)) {
        setTimeout(() => settle('open'), 250);
      } else {
        settle('open');
      }
    });
    socket.on('data', (chunk) => {
      banner += chunk.toString('utf8').replace(/[\r\n]+/g, ' ').slice(0, 120);
      settle('open');
    });
    socket.on('timeout', () => settle('filtered'));
    socket.on('error', (err: NodeJS.ErrnoException) => {
      if (err.code === 'ECONNREFUSED') settle('closed');
      else settle('filtered');
    });

    try {
      socket.connect(port, host);
    } catch {
      settle('filtered');
    }
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// NMAP-STYLE PORT SCAN + REAL BANNER / SERVICE FINGERPRINTING
// ─────────────────────────────────────────────────────────────────────────────
const COMMON_PORTS: Array<{ port: number; service: string; risk: SeverityLevel; notes: string }> = [
  { port: 21, service: 'FTP', risk: 'critical', notes: 'Plaintext file transfer — credential/data interception risk' },
  { port: 22, service: 'SSH', risk: 'medium', notes: 'Secure shell — enforce key-based authentication & fail2ban' },
  { port: 23, service: 'Telnet', risk: 'critical', notes: 'Unencrypted remote shell — immediate remediation required' },
  { port: 25, service: 'SMTP', risk: 'medium', notes: 'Mail transfer — verify TLS & relay protection' },
  { port: 53, service: 'DNS', risk: 'low', notes: 'DNS resolver — restrict zone transfers' },
  { port: 80, service: 'HTTP', risk: 'medium', notes: 'Unencrypted web — enforce HTTPS 301 redirect' },
  { port: 110, service: 'POP3', risk: 'high', notes: 'Plaintext mail retrieval — use POP3S (995)' },
  { port: 143, service: 'IMAP', risk: 'high', notes: 'Plaintext mail access — use IMAPS (993)' },
  { port: 443, service: 'HTTPS', risk: 'info', notes: 'Encrypted TLS web endpoint' },
  { port: 445, service: 'SMB', risk: 'critical', notes: 'File sharing — block external access, enforce SMBv3 signing' },
  { port: 3000, service: 'App/Node', risk: 'low', notes: 'Web application / Node.js service port' },
  { port: 3306, service: 'MySQL', risk: 'critical', notes: 'Database port — must not be exposed outside trusted VLAN' },
  { port: 3389, service: 'RDP', risk: 'critical', notes: 'Remote desktop — restrict behind VPN & enforce NLA/MFA' },
  { port: 5000, service: 'API-Service', risk: 'low', notes: 'Application backend API port' },
  { port: 5173, service: 'Vite-Web', risk: 'info', notes: 'Frontend web console port' },
  { port: 5432, service: 'PostgreSQL', risk: 'critical', notes: 'Database port — isolate inside encrypted private VLAN' },
  { port: 6379, service: 'Redis', risk: 'critical', notes: 'In-memory cache/session store — restrict & require AUTH' },
  { port: 8080, service: 'HTTP-Alt', risk: 'medium', notes: 'Alternate HTTP/proxy listener — verify auth controls' },
  { port: 8443, service: 'HTTPS-Alt', risk: 'low', notes: 'Alternate HTTPS port — verify TLS certificate' },
  { port: 9200, service: 'Elasticsearch', risk: 'critical', notes: 'Search index — restrict unauthenticated access' },
  { port: 27017, service: 'MongoDB', risk: 'critical', notes: 'Database port — isolate from untrusted network access' },
];

export async function runNmapScan(host: string, targetPort?: number, serverHeader?: string): Promise<NmapScanResult> {
  const scanTime = new Date().toISOString();
  const openPorts: PortInfo[] = [];
  const filteredPorts: number[] = [];
  let closedPorts = 0;

  const portDefs = [...COMMON_PORTS];
  if (targetPort && !portDefs.some((p) => p.port === targetPort)) {
    portDefs.push({
      port: targetPort,
      service: 'Target-Web',
      risk: targetPort === 443 || targetPort === 8443 ? 'info' : 'low',
      notes: 'Target application port specified in URL',
    });
  }

  const results = await Promise.all(
    portDefs.map(async (portDef) => {
      const probe = await probeTcpPort(host, portDef.port, 1400);
      return { ...portDef, state: probe.state, banner: probe.banner };
    })
  );

  let detectedStack = serverHeader || '';
  for (const r of results) {
    if (r.state === 'open') {
      if (!detectedStack && r.banner) detectedStack = r.banner;
      // On localhost, MongoDB 27017 bound to loopback shouldn't be treated identically to internet-exposed, still noted cleanly
      const effectiveRisk: SeverityLevel =
        isLocalHostname(host) && [27017, 5432, 3306].includes(r.port) ? 'high' : r.risk;

      openPorts.push({
        port: r.port,
        protocol: 'tcp',
        service: r.service,
        state: 'open',
        version: r.banner || (r.port === targetPort && serverHeader ? serverHeader : undefined),
        risk: effectiveRisk,
        notes: r.notes,
      });
    } else if (r.state === 'filtered') {
      filteredPorts.push(r.port);
    } else {
      closedPorts++;
    }
  }

  const riskySvcPorts = openPorts.filter((p) => p.risk === 'critical' || p.risk === 'high');
  const osGuess = detectedStack
    ? `Fingerprinted service stack: ${detectedStack}`
    : isLocalHostname(host)
      ? `Local host (${process.platform} / Node.js TCP stack)`
      : 'Remote host TCP/IP stack (filtered banner)';

  return {
    host,
    scanTime,
    openPorts,
    filteredPorts,
    closedPorts,
    hostStatus: openPorts.length > 0 ? 'up' : filteredPorts.length > 0 ? 'up' : 'unknown',
    osDetection: osGuess,
    riskySvcPorts,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// TLS / SSL ANALYSIS
// ─────────────────────────────────────────────────────────────────────────────
export async function runTLSAnalysis(
  host: string,
  port = 443,
  isHttpsTarget = true,
  httpHeaders: Record<string, string | string[]> = {}
): Promise<TLSAnalysisResult> {
  const hstsHeader = headerStr(httpHeaders, 'strict-transport-security');
  const hsts = Boolean(hstsHeader);

  // If the scanned target itself is an HTTP URL (e.g. http://localhost:5000), probe 443 if remote, or report plaintext HTTP cleanly
  if (!isHttpsTarget && isLocalHostname(host)) {
    return {
      host,
      port,
      status: 'warning',
      protocol: 'HTTP (Plaintext — Local Development)',
      cipherSuite: 'None (HTTP over loopback)',
      certificateValid: false,
      certificateExpiry: 'N/A (No TLS listener on local HTTP port)',
      certificateIssuer: 'N/A',
      vulnerabilities: ['Local HTTP listener without TLS — ensure production deployment terminates TLS 1.2+/1.3'],
      score: 'C',
      hsts: false,
      ocspStapling: false,
      perfectForwardSecrecy: false,
    };
  }

  return new Promise((resolve) => {
    const vulnerabilities: string[] = [];
    let protocol = 'Unknown';
    let cipherSuite = 'Unknown';
    let certValid = false;
    let certExpiry = 'Unknown';
    let certIssuer = 'Unknown';
    let pfs = false;

    const options: tls.ConnectionOptions = {
      host,
      port,
      servername: net.isIP(host) ? undefined : host,
      rejectUnauthorized: false,
      timeout: 5000,
      checkServerIdentity: () => undefined,
    };

    try {
      const socket = tls.connect(options, () => {
        const cert = socket.getPeerCertificate(true);
        const cipher = socket.getCipher();
        protocol = socket.getProtocol() || 'Unknown';
        cipherSuite = cipher?.name || 'Unknown';

        if (cert && cert.valid_to) {
          const expiry = new Date(cert.valid_to);
          certExpiry = expiry.toISOString();
          const now = new Date();
          certValid = expiry > now;
          certIssuer = String(cert.issuer?.O || cert.issuer?.CN || 'Unknown CA');
          if (!certValid) {
            vulnerabilities.push(`SSL/TLS certificate expired on ${cert.valid_to}`);
          } else if (expiry.getTime() - now.getTime() < 30 * 86400000) {
            vulnerabilities.push('Certificate expires within 30 days — schedule renewal');
          }
        } else {
          vulnerabilities.push('No valid X.509 peer certificate returned');
        }

        if (protocol.includes('TLSv1') && !protocol.includes('TLSv1.2') && !protocol.includes('TLSv1.3')) {
          vulnerabilities.push(`Deprecated protocol ${protocol} enabled — disable TLS 1.0/1.1`);
        }

        if (cipherSuite.includes('RC4') || cipherSuite.includes('DES') || cipherSuite.includes('NULL') || cipherSuite.includes('MD5')) {
          vulnerabilities.push(`Weak cipher suite negotiated: ${cipherSuite}`);
        }

        // TLS 1.3 enforces ephemeral key exchange (PFS) on every cipher suite
        pfs =
          protocol.includes('TLSv1.3') ||
          cipherSuite.includes('ECDHE') ||
          cipherSuite.includes('DHE') ||
          cipherSuite.startsWith('TLS_AES_') ||
          cipherSuite.startsWith('TLS_CHACHA20_');

        if (!pfs) {
          vulnerabilities.push('Perfect Forward Secrecy (PFS) not negotiated');
        }
        if (isHttpsTarget && !hsts) {
          vulnerabilities.push('Strict-Transport-Security (HSTS) header missing on HTTPS response');
        }

        socket.end();

        const score = computeTLSScore(protocol, certValid, vulnerabilities, hsts, pfs, cipherSuite);

        resolve({
          host,
          port,
          status: vulnerabilities.length === 0 ? 'pass' : vulnerabilities.some((v) => v.includes('expired') || v.includes('Deprecated')) ? 'fail' : 'warning',
          protocol,
          cipherSuite,
          certificateValid: certValid,
          certificateExpiry: certExpiry,
          certificateIssuer: certIssuer,
          vulnerabilities,
          score,
          hsts,
          ocspStapling: false,
          perfectForwardSecrecy: pfs,
        });
      });

      socket.on('error', (err) => {
        resolve({
          host,
          port,
          status: isHttpsTarget ? 'fail' : 'warning',
          protocol: isHttpsTarget ? 'TLS Connection Failed' : 'HTTP Only (Port 443 Closed)',
          cipherSuite: 'N/A',
          certificateValid: false,
          certificateExpiry: 'N/A',
          certificateIssuer: 'N/A',
          vulnerabilities: [isHttpsTarget ? `TLS connection failed: ${err.message}` : `HTTPS listener unavailable (${err.message}); traffic unencrypted`],
          score: isHttpsTarget ? 'F' : 'C',
          hsts: false,
          ocspStapling: false,
          perfectForwardSecrecy: false,
        });
      });

      socket.setTimeout(5000, () => {
        socket.destroy();
        resolve({
          host,
          port,
          status: 'error',
          protocol: 'Timeout',
          cipherSuite: 'N/A',
          certificateValid: false,
          certificateExpiry: 'N/A',
          certificateIssuer: 'N/A',
          vulnerabilities: ['TLS handshake timed out'],
          score: 'Unknown',
          hsts: false,
          ocspStapling: false,
          perfectForwardSecrecy: false,
        });
      });
    } catch (err) {
      resolve({
        host,
        port,
        status: 'error',
        protocol: 'Error',
        cipherSuite: 'N/A',
        certificateValid: false,
        certificateExpiry: 'N/A',
        certificateIssuer: 'N/A',
        vulnerabilities: [String(err)],
        score: 'Unknown',
        hsts: false,
        ocspStapling: false,
        perfectForwardSecrecy: false,
      });
    }
  });
}

function computeTLSScore(
  protocol: string,
  certValid: boolean,
  vulns: string[],
  hsts: boolean,
  pfs: boolean,
  cipher: string
): TLSAnalysisResult['score'] {
  let score = 100;
  if (!certValid) score -= 45;
  if (!hsts) score -= 8;
  if (!pfs) score -= 12;
  if (protocol.includes('TLSv1.0')) score -= 25;
  if (protocol.includes('TLSv1.1')) score -= 15;
  if (cipher.includes('RC4') || cipher.includes('DES')) score -= 30;
  if (protocol.includes('TLSv1.3') && certValid && pfs && hsts && vulns.length === 0) return 'A+';
  score -= Math.max(0, vulns.length - (hsts ? 0 : 1)) * 5;

  if (score >= 95) return 'A+';
  if (score >= 82) return 'A';
  if (score >= 68) return 'B';
  if (score >= 52) return 'C';
  if (score >= 35) return 'D';
  return 'F';
}

// ─────────────────────────────────────────────────────────────────────────────
// SECURITY HEADER AUDIT
// ─────────────────────────────────────────────────────────────────────────────
const REQUIRED_HEADERS: Array<{ header: string; severity: SeverityLevel; recommendation: string }> = [
  { header: 'Strict-Transport-Security', severity: 'critical', recommendation: 'Add Strict-Transport-Security: max-age=31536000; includeSubDomains; preload' },
  { header: 'Content-Security-Policy', severity: 'high', recommendation: 'Configure a strict Content-Security-Policy to mitigate XSS & script injection' },
  { header: 'X-Content-Type-Options', severity: 'medium', recommendation: 'Add X-Content-Type-Options: nosniff' },
  { header: 'X-Frame-Options', severity: 'high', recommendation: 'Add X-Frame-Options: DENY or SAMEORIGIN (or CSP frame-ancestors)' },
  { header: 'Referrer-Policy', severity: 'medium', recommendation: 'Add Referrer-Policy: strict-origin-when-cross-origin' },
  { header: 'Permissions-Policy', severity: 'medium', recommendation: 'Add Permissions-Policy to disable unused browser sensors/APIs' },
  { header: 'X-XSS-Protection', severity: 'low', recommendation: 'Legacy XSS filter header (optional when strict CSP is active)' },
];

export async function runHeaderAudit(url: string, preFetched?: HttpResponse): Promise<SecurityHeaderAuditResult> {
  const response = preFetched || (await httpRequest(url, { method: 'GET', timeoutMs: 5000, followRedirects: true }));
  const headers = response.headers;
  const isHttps = response.finalUrl.startsWith('https://');
  const headerChecks: HeaderCheckResult[] = [];
  const missingCritical: string[] = [];

  for (const def of REQUIRED_HEADERS) {
    const value = headerStr(headers, def.header);
    const present = Boolean(value);

    // On plain HTTP local endpoints, HSTS cannot be enforced over HTTP — downgrade from critical fail to warning
    const effectiveSeverity: SeverityLevel =
      def.header === 'Strict-Transport-Security' && !isHttps && isLocalHostname(new URL(url).hostname)
        ? 'medium'
        : def.severity;

    headerChecks.push({
      header: def.header,
      present,
      value: present ? value.slice(0, 200) : undefined,
      recommendation: present ? '✓ Header is present' : def.recommendation,
      severity: effectiveSeverity,
    });

    if (!present && effectiveSeverity === 'critical') {
      missingCritical.push(def.header);
    }
  }

  const poweredBy = headerStr(headers, 'x-powered-by');
  if (poweredBy) {
    headerChecks.push({
      header: 'X-Powered-By (Fingerprint Leak)',
      present: true,
      value: poweredBy,
      recommendation: 'Disable X-Powered-By header (app.disable("x-powered-by")) to hinder attacker fingerprinting',
      severity: 'medium',
    });
  }

  const missingHighOrMed = headerChecks.filter((h) => !h.present && (h.severity === 'high' || h.severity === 'medium')).length;
  let grade: SecurityHeaderAuditResult['overallGrade'] = 'A';
  if (response.statusCode === 0) grade = 'F';
  else if (missingCritical.length > 0) grade = 'D';
  else if (missingHighOrMed >= 4) grade = 'D';
  else if (missingHighOrMed >= 2) grade = 'C';
  else if (missingHighOrMed >= 1) grade = 'B';

  return {
    url: response.finalUrl || url,
    status: response.statusCode === 0 ? 'error' : missingCritical.length > 0 ? 'fail' : missingHighOrMed > 0 ? 'warning' : 'pass',
    headers: headerChecks,
    missingCritical,
    overallGrade: grade,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// OWASP VULNERABILITY ASSESSMENT (Accurate — Zero Naive False Positives)
// ─────────────────────────────────────────────────────────────────────────────
const SQL_ERROR_SIGNATURES = [
  'you have an error in your sql syntax',
  'warning: mysql_',
  'unclosed quotation mark after the character string',
  'quoted string not properly terminated',
  'pg_query():',
  'postgresql query failed',
  'sqlite3::',
  'microsoft ole db provider for sql server',
  'odbc sql server driver',
  'ora-01756',
  'mongoservererror',
  'cast to objectid failed',
];

export async function runVulnerabilityAssessment(baseUrl: string, homeRes?: HttpResponse): Promise<VulnerabilityResult[]> {
  const results: VulnerabilityResult[] = [];
  const root = homeRes || (await httpRequest(baseUrl, { timeoutMs: 4000, followRedirects: true }));

  // 1. SQL/NoSQL Injection Error Signature Probe
  const sqlProbe = await httpRequest(`${baseUrl}/?id=1'%22--`, { timeoutMs: 3000, followRedirects: true });
  const sqlBodyLower = sqlProbe.body.toLowerCase();
  const sqlDetected = SQL_ERROR_SIGNATURES.some((sig) => sqlBodyLower.includes(sig));
  results.push({
    id: 'sqli-001',
    name: 'SQL / NoSQL Injection Error Disclosure',
    severity: 'critical',
    cvssScore: 9.8,
    cveId: 'CWE-89',
    description: 'Probes query parameters for unescaped SQL/NoSQL syntax error signatures',
    affected: 'Application database query layer',
    status: sqlProbe.statusCode === 0 ? 'unknown' : sqlDetected ? 'detected' : 'not_detected',
    remediation: 'Use parameterized queries / Mongoose strict schemas and suppress database exception details.',
  });

  // 2. Reflected Cross-Site Scripting (XSS) — only detected in HTML responses
  const xssToken = 'pgXssProbe9482';
  const xssPayload = `<${xssToken}>`;
  const xssProbe = await httpRequest(`${baseUrl}/?q=${encodeURIComponent(xssPayload)}`, { timeoutMs: 3000, followRedirects: true });
  const xssCt = headerStr(xssProbe.headers, 'content-type').toLowerCase();
  const xssDetected = xssCt.includes('text/html') && xssProbe.body.includes(xssPayload);
  results.push({
    id: 'xss-001',
    name: 'Reflected Cross-Site Scripting (XSS)',
    severity: 'high',
    cvssScore: 7.4,
    cveId: 'CWE-79',
    description: 'Tests whether unencoded HTML/script payloads reflect in text/html responses',
    affected: 'Web frontend rendering layer',
    status: xssProbe.statusCode === 0 ? 'unknown' : xssDetected ? 'detected' : 'not_detected',
    remediation: 'Contextually encode output, enforce strict Content-Security-Policy, and validate inputs.',
  });

  // 3. Open Redirect Probe
  const redirectProbe = await httpRequest(`${baseUrl}/?next=https://evil.example`, { timeoutMs: 3000, followRedirects: false });
  const redirectLoc = headerStr(redirectProbe.headers, 'location').toLowerCase();
  const redirectDetected =
    redirectProbe.statusCode >= 301 && redirectProbe.statusCode <= 308 && redirectLoc.includes('evil.example');
  results.push({
    id: 'redirect-001',
    name: 'Open Redirect',
    severity: 'medium',
    cvssScore: 6.1,
    cveId: 'CWE-601',
    description: 'Checks whether redirect parameters blindly forward users to external attacker domains',
    affected: 'Authentication & navigation redirects',
    status: redirectProbe.statusCode === 0 ? 'unknown' : redirectDetected ? 'detected' : 'not_detected',
    remediation: 'Restrict redirect destinations against an explicit allowlist of trusted origins.',
  });

  // 4. Directory / Path Traversal
  const traversalProbe = await httpRequest(`${baseUrl}/../../etc/passwd`, { timeoutMs: 3000, followRedirects: false });
  const traversalDetected = traversalProbe.body.includes('root:x:0:0:') || traversalProbe.body.includes('/bin/bash');
  results.push({
    id: 'traversal-001',
    name: 'Directory / Path Traversal',
    severity: 'critical',
    cvssScore: 9.1,
    cveId: 'CWE-22',
    description: 'Tests whether path traversal payloads read server OS files outside webroot',
    affected: 'Static file & download endpoints',
    status: traversalProbe.statusCode === 0 ? 'unknown' : traversalDetected ? 'detected' : 'not_detected',
    remediation: 'Canonicalize paths using path.resolve and enforce root directory containment.',
  });

  // 5. Sensitive Secret / Config File Exposure (verified by content signature, ignoring SPA HTML 200 fallbacks)
  const sensitiveChecks: Array<{ path: string; sig: RegExp }> = [
    { path: '/.env', sig: /(MONGODB_URI|JWT_SECRET|DB_PASSWORD|AWS_SECRET|API_KEY)=/i },
    { path: '/.git/config', sig: /\[core\]/i },
    { path: '/phpinfo.php', sig: /phpinfo\(\)|PHP Version/i },
    { path: '/server-status', sig: /Apache Server Status/i },
  ];
  let sensitiveExposedPath = '';
  const sensResults = await Promise.all(
    sensitiveChecks.map(async (item) => {
      const p = await httpRequest(`${baseUrl}${item.path}`, { timeoutMs: 2500, followRedirects: false });
      return { path: item.path, matched: p.statusCode === 200 && item.sig.test(p.body) };
    })
  );
  const foundSens = sensResults.find((r) => r.matched);
  if (foundSens) sensitiveExposedPath = foundSens.path;
  results.push({
    id: 'exposure-001',
    name: 'Sensitive Secret & Config Exposure',
    severity: 'critical',
    cvssScore: 9.0,
    cveId: 'CWE-200',
    description: 'Probes for publicly readable .env secrets, .git/config, and diagnostic pages',
    affected: sensitiveExposedPath || 'Web root & hidden config files',
    status: sensitiveExposedPath ? 'detected' : 'not_detected',
    remediation: 'Block dotfile access at web server/CDN and rotate any exposed credentials immediately.',
  });

  // 6. CSRF & Cookie SameSite Safeguards
  const cookies = headerStr(root.headers, 'set-cookie').toLowerCase();
  const rootCt = headerStr(root.headers, 'content-type').toLowerCase();
  const isJsonOrSpa = rootCt.includes('application/json') || root.body.includes('id="root"');
  const hasCookieWithoutSameSite = Boolean(cookies) && !cookies.includes('samesite');
  const hasHtmlFormWithoutCsrf =
    rootCt.includes('text/html') &&
    root.body.toLowerCase().includes('<form') &&
    !root.body.toLowerCase().includes('csrf') &&
    !isJsonOrSpa;
  const csrfDetected = hasCookieWithoutSameSite || hasHtmlFormWithoutCsrf;
  results.push({
    id: 'csrf-001',
    name: 'CSRF & Session Cookie Guard',
    severity: 'high',
    cvssScore: 7.5,
    cveId: 'CWE-352',
    description: 'Evaluates SameSite cookie policy and anti-CSRF protections on state-changing flows',
    affected: 'Session cookies & HTML form handlers',
    status: root.statusCode === 0 ? 'unknown' : csrfDetected ? 'detected' : 'not_detected',
    remediation: 'Enforce SameSite=Strict/Lax on auth cookies and verify CSRF/Origin headers on state changes.',
  });

  // 7. Error Page Stack Trace & Technology Disclosure
  const errProbe = await httpRequest(`${baseUrl}/nonexistent-dpdp-audit-check-404`, { timeoutMs: 3000, followRedirects: false });
  const errPoweredBy = headerStr(errProbe.headers, 'x-powered-by');
  const infoDisclosed =
    errProbe.body.includes('at Object.') ||
    errProbe.body.includes('node_modules/') ||
    errProbe.body.includes('Traceback (most recent call last)') ||
    Boolean(errPoweredBy);
  results.push({
    id: 'info-001',
    name: 'Stack Trace & Server Fingerprint Disclosure',
    severity: 'medium',
    cvssScore: 5.3,
    cveId: 'CWE-209',
    description: 'Verifies 404/error responses do not leak stack traces, filesystem paths, or X-Powered-By',
    affected: 'Error handling middleware',
    status: errProbe.statusCode === 0 ? 'unknown' : infoDisclosed ? 'detected' : 'not_detected',
    remediation: 'Disable verbose stack traces in production and strip X-Powered-By via Helmet.',
  });

  return results;
}

// ─────────────────────────────────────────────────────────────────────────────
// PENETRATION TEST VECTORS (Genuine HTTP Method, JWT, CORS & Burst Probes)
// ─────────────────────────────────────────────────────────────────────────────
export async function runPenetrationTests(
  baseUrl: string,
  preOptions?: HttpResponse,
  hasSpf?: boolean,
  hasDmarc?: boolean
): Promise<PenTestResult[]> {
  const results: PenTestResult[] = [];

  // 1. Real HTTP OPTIONS & TRACE probe
  const [optionsRes, traceRes] = await Promise.all([
    preOptions || httpRequest(baseUrl, { method: 'OPTIONS', timeoutMs: 3000 }),
    httpRequest(baseUrl, { method: 'TRACE', timeoutMs: 3000 }),
  ]);
  const allowHeader = headerStr(optionsRes.headers, 'allow').toUpperCase();
  const dangerousMethods = ['TRACE', 'CONNECT', 'PROPFIND', 'PROPPATCH'].filter((m) => allowHeader.includes(m));
  if (traceRes.statusCode === 200 && !dangerousMethods.includes('TRACE')) {
    dangerousMethods.push('TRACE');
  }
  results.push({
    vector: 'Dangerous HTTP Methods (OPTIONS / TRACE)',
    description: 'Sends live OPTIONS and TRACE requests to check for XST or dangerous WebDAV verbs',
    tested: `OPTIONS & TRACE ${baseUrl}`,
    status: optionsRes.statusCode === 0 ? 'warning' : dangerousMethods.length > 0 ? 'fail' : 'pass',
    finding:
      optionsRes.statusCode === 0
        ? `Target did not respond to OPTIONS (${optionsRes.error || 'unreachable'})`
        : dangerousMethods.length > 0
          ? `Dangerous HTTP methods enabled: ${dangerousMethods.join(', ')}`
          : `OPTIONS HTTP ${optionsRes.statusCode}; TRACE rejected (${traceRes.statusCode || 'blocked'})`,
    cvssScore: dangerousMethods.length > 0 ? 5.8 : 0,
  });

  // 2. HTTP -> HTTPS Transport Enforcement
  const parsed = new URL(baseUrl);
  const httpUrl = `http://${parsed.hostname}${parsed.port && parsed.port !== '443' ? `:${parsed.port}` : ''}`;
  const httpRes = await httpRequest(httpUrl, { method: 'GET', timeoutMs: 3000, followRedirects: false });
  const loc = headerStr(httpRes.headers, 'location').toLowerCase();
  const redirectsToHttps = httpRes.statusCode >= 301 && httpRes.statusCode <= 308 && loc.startsWith('https://');
  results.push({
    vector: 'HTTP to HTTPS Redirect Enforcement',
    description: 'Verifies whether plaintext HTTP requests automatically upgrade to HTTPS',
    tested: `GET ${httpUrl} (no redirect follow)`,
    status: redirectsToHttps ? 'pass' : isLocalHostname(parsed.hostname) ? 'info' : 'warning',
    finding: redirectsToHttps
      ? `HTTP ${httpRes.statusCode} redirects cleanly to ${loc}`
      : isLocalHostname(parsed.hostname)
        ? `Local development HTTP (${httpRes.statusCode || 'timeout'}) — enforce HTTPS 301 at production edge`
        : `HTTP returned ${httpRes.statusCode || 'no response'} without HTTPS Location redirect`,
    cvssScore: redirectsToHttps || isLocalHostname(parsed.hostname) ? 0 : 5.3,
  });

  // 3. Forged JWT "alg: none" Attack Vector
  const fakeJwt =
    Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url') +
    '.' +
    Buffer.from(JSON.stringify({ userId: '1', role: 'super_admin' })).toString('base64url') +
    '.';
  const jwtRes = await httpRequest(`${baseUrl}/api/v1/auth/me`, {
    method: 'GET',
    timeoutMs: 3000,
    headers: { Authorization: `Bearer ${fakeJwt}` },
  });
  const jwtProtected = [401, 403, 404].includes(jwtRes.statusCode);
  results.push({
    vector: 'JWT "alg: none" Signature Bypass',
    description: 'Sends an unsigned forged admin JWT in Authorization header to auth endpoint',
    tested: `GET ${baseUrl}/api/v1/auth/me with forged alg:none Bearer token`,
    status: jwtRes.statusCode === 0 ? 'info' : jwtProtected ? 'pass' : 'fail',
    finding:
      jwtRes.statusCode === 0
        ? 'Auth endpoint unavailable on target URL'
        : jwtRes.statusCode === 401 || jwtRes.statusCode === 403
          ? `Forged alg:none token rejected cleanly (HTTP ${jwtRes.statusCode})`
          : jwtRes.statusCode === 404
            ? 'No /api/v1/auth/me route exposed on target (HTTP 404)'
            : `CRITICAL: Endpoint returned HTTP ${jwtRes.statusCode} when given unsigned JWT!`,
    cveId: 'CVE-2015-9235',
    cvssScore: jwtProtected || jwtRes.statusCode === 0 ? 0 : 9.8,
  });

  // 4. Rate Limiting & Brute Force Resilience
  const rlResponses = await Promise.all(
    Array.from({ length: 5 }).map(() =>
      httpRequest(`${baseUrl}/api/v1/auth/login`, {
        method: 'POST',
        timeoutMs: 2500,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'probe@example.invalid', password: 'invalid-probe-password' }),
      })
    )
  );
  const sampleRl = rlResponses[0];
  const rlHeader =
    headerStr(sampleRl.headers, 'ratelimit-limit') ||
    headerStr(sampleRl.headers, 'x-ratelimit-limit');
  const rateLimited = rlResponses.some((r) => r.statusCode === 429) || Boolean(rlHeader);
  results.push({
    vector: 'Brute Force & Rate Limiting Headers',
    description: 'Inspects RateLimit-* headers and burst behavior on authentication routes',
    tested: `5 POST probes to ${baseUrl}/api/v1/auth/login`,
    status: sampleRl.statusCode === 0 ? 'info' : rateLimited ? 'pass' : 'warning',
    finding:
      sampleRl.statusCode === 0
        ? 'Target login API not reachable on this URL'
        : rateLimited
          ? `Rate limiting active (${rlHeader ? `Limit=${rlHeader}` : 'HTTP 429 enforced'})`
          : `No RateLimit headers or 429 observed across 5 probes (HTTP ${sampleRl.statusCode})`,
    cvssScore: rateLimited || sampleRl.statusCode === 0 ? 0 : 6.5,
  });

  // 5. Cookie Security Attributes
  const homeProbe = await httpRequest(baseUrl, { timeoutMs: 3000, followRedirects: true });
  const cookieHeader = headerStr(homeProbe.headers, 'set-cookie');
  const missingFlags: string[] = [];
  if (cookieHeader) {
    const lowerC = cookieHeader.toLowerCase();
    if (!lowerC.includes('httponly')) missingFlags.push('HttpOnly');
    if (homeProbe.finalUrl.startsWith('https://') && !lowerC.includes('secure')) missingFlags.push('Secure');
    if (!lowerC.includes('samesite')) missingFlags.push('SameSite');
  }
  results.push({
    vector: 'Session Cookie Security Flags',
    description: 'Audits Set-Cookie headers for HttpOnly, Secure, and SameSite enforcement',
    tested: `Set-Cookie header inspection on ${baseUrl}`,
    status: missingFlags.length === 0 ? 'pass' : missingFlags.length > 1 ? 'fail' : 'warning',
    finding: !cookieHeader
      ? 'No unauthenticated cookies issued on landing request (stateless posture)'
      : missingFlags.length === 0
        ? 'All security cookie flags (HttpOnly, Secure, SameSite) present'
        : `Cookie issued without: ${missingFlags.join(', ')}`,
    cvssScore: missingFlags.length * 2.5,
  });

  // 6. CORS Origin Reflection / Wildcard Probe
  const corsRes = await httpRequest(baseUrl, {
    method: 'GET',
    timeoutMs: 3000,
    headers: { Origin: 'https://attacker-evil-origin.example' },
  });
  const acao = headerStr(corsRes.headers, 'access-control-allow-origin');
  const acac = headerStr(corsRes.headers, 'access-control-allow-credentials').toLowerCase() === 'true';
  const corsReflected = acao === 'https://attacker-evil-origin.example';
  const corsWildcardCreds = acao === '*' && acac;
  const corsVuln = corsReflected || corsWildcardCreds;
  results.push({
    vector: 'CORS Untrusted Origin Reflection',
    description: 'Sends forged Origin: https://attacker-evil-origin.example to test cross-origin access policy',
    tested: `GET ${baseUrl} with Origin: https://attacker-evil-origin.example`,
    status: corsVuln ? 'fail' : acao === '*' ? 'warning' : 'pass',
    finding: corsReflected
      ? `CRITICAL: Server reflected untrusted Origin (${acao})${acac ? ' with Allow-Credentials: true' : ''}`
      : corsWildcardCreds
        ? 'Wildcard (*) combined with Access-Control-Allow-Credentials'
        : `CORS restricted (ACAO: ${acao || 'not exposed to untrusted origin'})`,
    cveId: 'CWE-942',
    cvssScore: corsVuln ? 8.1 : acao === '*' ? 3.5 : 0,
  });

  // 7. Domain Anti-Spoofing (SPF & DMARC) — real DNS TXT lookup
  if (!isLocalHostname(parsed.hostname)) {
    results.push({
      vector: 'Domain Phishing Defense (SPF & DMARC)',
      description: 'Checks DNS TXT records for SPF and _dmarc policies protecting users against domain spoofing',
      tested: `DNS TXT lookup for ${parsed.hostname} and _dmarc.${parsed.hostname}`,
      status: hasSpf && hasDmarc ? 'pass' : hasSpf || hasDmarc ? 'warning' : 'fail',
      finding:
        hasSpf && hasDmarc
          ? 'Both SPF and DMARC DNS policies verified'
          : `Missing DNS email security: ${!hasSpf ? 'SPF ' : ''}${!hasDmarc ? 'DMARC' : ''}`.trim(),
      cvssScore: hasSpf && hasDmarc ? 0 : 4.5,
    });
  }

  return results;
}

// ─────────────────────────────────────────────────────────────────────────────
// MALWARE, WEBSHELL & CREDENTIAL LEAKAGE CHECK
// ─────────────────────────────────────────────────────────────────────────────
export async function runMalwareCheck(host: string, url: string, homeRes?: HttpResponse): Promise<MalwareCheckResult> {
  const threatIndicators: ThreatIndicator[] = [];
  let reputationScore = 100;

  const suspiciousPaths = ['/wp-admin/admin-ajax.php', '/cgi-bin/login.cgi', '/shell.php', '/cmd.php', '/c99.php'];
  const pathProbes = await Promise.all(
    suspiciousPaths.map(async (p) => ({ path: p, res: await httpRequest(`${url}${p}`, { timeoutMs: 2000 }) }))
  );
  for (const item of pathProbes) {
    const ct = headerStr(item.res.headers, 'content-type').toLowerCase();
    // Ignore SPA catch-all HTML shells unless php/shell indicators appear
    if (item.res.statusCode === 200 && !ct.includes('text/html') && item.res.body.length > 40) {
      threatIndicators.push({
        type: 'Suspicious Endpoint',
        indicator: item.path,
        source: 'PrivacyGuard Signature DB',
        severity: 'critical',
        description: `Exposed path matches webshell/backdoor signature: ${item.path}`,
      });
      reputationScore -= 25;
    }
  }

  const page = homeRes || (await httpRequest(url, { timeoutMs: 4000, followRedirects: true }));
  const body = page.body || '';
  const bodyLower = body.toLowerCase();

  const driveByPatterns = ['eval(base64_decode', 'document.write(unescape', '<iframe src="data:text/html'];
  for (const pattern of driveByPatterns) {
    if (bodyLower.includes(pattern)) {
      threatIndicators.push({
        type: 'Drive-By / Obfuscated JS Indicator',
        indicator: pattern,
        source: 'OWASP Client Malware Pattern',
        severity: 'critical',
        description: `Response contains obfuscated execution pattern: "${pattern}"`,
      });
      reputationScore -= 30;
    }
  }

  const cryptoPatterns = ['coinhive', 'cryptoloot', 'coin-have', 'jsecoin'];
  for (const pattern of cryptoPatterns) {
    if (bodyLower.includes(pattern)) {
      threatIndicators.push({
        type: 'Cryptojacking Script',
        indicator: pattern,
        source: 'Cryptojacking Threat DB',
        severity: 'high',
        description: `Detected cryptomining script reference: ${pattern}`,
      });
      reputationScore -= 25;
    }
  }

  // Secret / API Key Leakage Scan in HTML/Response
  const secretSignatures: Array<{ name: string; regex: RegExp }> = [
    { name: 'OpenAI API Key', regex: /\bsk-[A-Za-z0-9]{32,}\b/ },
    { name: 'AWS Access Key ID', regex: /\bAKIA[0-9A-Z]{16}\b/ },
    { name: 'MongoDB Connection URI', regex: /mongodb(\+srv)?:\/\/[^:\s]+:[^@\s]+@/i },
    { name: 'Google API Key', regex: /\bAIza[0-9A-Za-z\-_]{35}\b/ },
  ];
  for (const sig of secretSignatures) {
    if (sig.regex.test(body)) {
      threatIndicators.push({
        type: 'Hardcoded Secret / Credential Leak',
        indicator: sig.name,
        source: 'PrivacyGuard DLP Inspector',
        severity: 'critical',
        description: `Exposed ${sig.name} detected inside public HTTP response body!`,
      });
      reputationScore -= 35;
    }
  }

  // Mixed-Content Script Check on HTTPS sites
  if (page.finalUrl.startsWith('https://') && /<script[^>]+src=["']http:\/\//i.test(body)) {
    threatIndicators.push({
      type: 'Mixed-Content Script Inclusion',
      indicator: '<script src="http://...">',
      source: 'Transport Integrity Audit',
      severity: 'medium',
      description: 'HTTPS page loads insecure plaintext http:// JavaScript (MITM risk)',
    });
    reputationScore -= 10;
  }

  reputationScore = Math.max(0, reputationScore);

  return {
    status: page.statusCode === 0 ? 'warning' : reputationScore >= 80 ? 'pass' : reputationScore >= 50 ? 'warning' : 'fail',
    threatIndicators,
    reputationScore,
    sandboxBehavior:
      page.statusCode === 0
        ? `Target ${host} did not return an HTTP body (${page.error || 'unreachable'})`
        : threatIndicators.length === 0
          ? `Clean response (${body.length} bytes inspected); 0 webshells, cryptominers, or leaked secrets detected`
          : `${threatIndicators.length} threat indicator(s) detected in live payload`,
    signatureMatches: threatIndicators.length,
    lastChecked: new Date().toISOString(),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// LIVE TARGET RECONNAISSANCE & PATH DISCOVERY (Runs once per scan)
// ─────────────────────────────────────────────────────────────────────────────
async function gatherTargetIntel(targetUrl: string): Promise<TargetIntel> {
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(targetUrl);
  } catch {
    parsedUrl = new URL('http://localhost:5000');
  }

  const host = parsedUrl.hostname;
  const baseUrl = `${parsedUrl.protocol}//${parsedUrl.host}`;
  const isLocal = isLocalHostname(host);
  const isHttps = parsedUrl.protocol === 'https:';
  const targetPort = parsedUrl.port ? parseInt(parsedUrl.port, 10) : isHttps ? 443 : 80;

  // 1. Live DNS + Primary HTTP GET + OPTIONS in parallel
  const [homeRes, optionsRes, dnsA, mxRecs, txtRecs, dmarcRecs] = await Promise.all([
    httpRequest(baseUrl, { method: 'GET', timeoutMs: 5000, followRedirects: true }),
    httpRequest(baseUrl, { method: 'OPTIONS', timeoutMs: 3000 }),
    dnsPromises.resolve4(host).catch(() => (isLocal ? ['127.0.0.1'] : [])),
    isLocal ? Promise.resolve([]) : dnsPromises.resolveMx(host).catch(() => []),
    isLocal ? Promise.resolve([]) : dnsPromises.resolveTxt(host).catch(() => []),
    isLocal ? Promise.resolve([]) : dnsPromises.resolveTxt(`_dmarc.${host}`).catch(() => []),
  ]);

  let reverseHostnames: string[] = [];
  if (dnsA.length > 0 && !isLocal) {
    reverseHostnames = await dnsPromises.reverse(dnsA[0]).catch(() => []);
  }

  const flatTxt = txtRecs.map((t) => t.join('')).join('\n');
  const flatDmarc = dmarcRecs.map((t) => t.join('')).join('\n');
  const hasSpf = flatTxt.toLowerCase().includes('v=spf1');
  const hasDmarc = flatDmarc.toLowerCase().includes('v=dmarc1');

  // 2. Discover key DPDP / Security / API routes in parallel
  const discoveryPaths = [
    '/health',
    '/robots.txt',
    '/sitemap.xml',
    '/.well-known/security.txt',
    '/security.txt',
    '/privacy',
    '/privacy-policy',
    '/terms',
    '/grievance',
    '/dsar',
    '/data-request',
    '/contact',
    '/api/v1/health',
    '/api/v1/auth/me',
    '/api/v1/users',
    '/api/v1/legal-refs',
    '/api/v1/audit-logs',
    '/api/v1/ai/ask',
    '/swagger',
    '/api-docs',
  ];

  const probeList = await Promise.all(
    discoveryPaths.map(async (p) => ({
      path: p,
      res: await httpRequest(`${baseUrl}${p}`, { method: 'GET', timeoutMs: 2500, followRedirects: true }),
    }))
  );
  const pathProbes: Record<string, HttpResponse> = {};
  const discoveredEndpoints: TargetReconSummary['discoveredEndpoints'] = [];
  for (const item of probeList) {
    pathProbes[item.path] = item.res;
    if (item.res.statusCode > 0 && item.res.statusCode < 400) {
      discoveredEndpoints.push({
        path: item.path,
        statusCode: item.res.statusCode,
        contentType: headerStr(item.res.headers, 'content-type').split(';')[0] || 'unknown',
      });
    }
  }

  // Extract external domains referenced in HTML (<script src>, <link href>, <iframe src>)
  const externalDomainsSet = new Set<string>();
  const urlMatches = homeRes.body.matchAll(/(?:src|href)=["'](https?:\/\/[^/"'\s>]+)/gi);
  for (const m of urlMatches) {
    try {
      const extHost = new URL(m[1]).hostname;
      if (extHost && extHost !== host) externalDomainsSet.add(extHost);
    } catch {
      // ignore invalid URI
    }
  }

  const serverHeader =
    headerStr(homeRes.headers, 'server') ||
    headerStr(homeRes.headers, 'x-powered-by') ||
    (headerStr(homeRes.headers, 'cf-ray') ? 'Cloudflare Edge' : '') ||
    (headerStr(homeRes.headers, 'x-vercel-id') ? 'Vercel Edge Network' : '');

  const contentType = headerStr(homeRes.headers, 'content-type').split(';')[0] || 'unknown';
  const isApiOnly = contentType.includes('application/json') || (homeRes.statusCode === 404 && homeRes.body.trim().startsWith('{'));

  // 3. Run real infra, vuln, pentest, and malware probes in parallel using live context
  const tlsPort = isHttps ? targetPort : 443;
  const [nmapResult, tlsResult, headerResult, vulnResults, penTestResults, malwareResults] = await Promise.all([
    runNmapScan(host, targetPort, serverHeader),
    runTLSAnalysis(host, tlsPort, isHttps || homeRes.finalUrl.startsWith('https://'), homeRes.headers),
    runHeaderAudit(baseUrl, homeRes),
    runVulnerabilityAssessment(baseUrl, homeRes),
    runPenetrationTests(baseUrl, optionsRes, hasSpf, hasDmarc),
    runMalwareCheck(host, baseUrl, homeRes),
  ]);

  const recon: TargetReconSummary = {
    reachable: homeRes.statusCode > 0 || nmapResult.openPorts.length > 0,
    finalUrl: homeRes.finalUrl || baseUrl,
    httpStatus: homeRes.statusCode,
    responseTimeMs: homeRes.ttfbMs,
    contentType,
    serverStack: serverHeader || nmapResult.osDetection,
    resolvedIps: dnsA,
    reverseHostnames,
    mxRecords: mxRecs.map((m) => m.exchange),
    hasSpf,
    hasDmarc,
    redirectedToHttps: !isHttps && homeRes.finalUrl.startsWith('https://'),
    discoveredEndpoints,
    externalDomains: Array.from(externalDomainsSet),
    isApiOnly,
    isLocalTarget: isLocal,
  };

  return {
    baseUrl,
    parsedUrl,
    host,
    isLocalTarget: isLocal,
    isHttpsTarget: isHttps || recon.redirectedToHttps,
    homeRes,
    optionsRes,
    recon,
    pathProbes,
    nmapResult,
    tlsResult,
    headerResult,
    vulnResults,
    penTestResults,
    malwareResults,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// HELPER: Aggregate real content across discovered pages
// ─────────────────────────────────────────────────────────────────────────────
function getLiveTextCorpus(intel: TargetIntel): string {
  const parts = [intel.homeRes.body];
  for (const p of ['/privacy', '/privacy-policy', '/terms', '/contact', '/grievance', '/dsar']) {
    if (intel.pathProbes[p]?.statusCode === 200) {
      parts.push(intel.pathProbes[p].body);
    }
  }
  return parts.join('\n').toLowerCase();
}

function makeOutcome(
  status: TestStatus,
  severity: SeverityLevel,
  finding: string,
  evidence: string[],
  remediation: string,
  meta: { owaspCategory?: string; certInReference?: string; cveReferences?: string[] } = {}
): Omit<TestResult, 'testId' | 'testName' | 'category' | 'description' | 'durationMs'> {
  return { status, severity, finding, evidence, remediation, ...meta };
}

// ─────────────────────────────────────────────────────────────────────────────
// 1:1 REAL-WORLD TECHNICAL TESTS FOR ALL 28 DPDP + 28 AI GOVERNANCE CONTROLS
// ─────────────────────────────────────────────────────────────────────────────
function runControlTechnicalTests(
  intel: TargetIntel,
  controlId: string,
  controlType: 'dpdp' | 'ai_governance',
  controlTitle: string
): Omit<TestResult, 'testId' | 'testName' | 'category' | 'description' | 'durationMs'> & {
  testId: string;
  testName: string;
  category: string;
  description: string;
} {
  const { recon, homeRes, pathProbes, nmapResult, tlsResult, headerResult, vulnResults, penTestResults, malwareResults } = intel;
  const corpus = getLiveTextCorpus(intel);
  const baseEv = [
    `Target: ${recon.finalUrl} (HTTP ${recon.httpStatus || 'N/A'}, ${recon.responseTimeMs}ms)`,
    `Resolved IP(s): ${recon.resolvedIps.join(', ') || 'unresolved'}`,
  ];

  if (!recon.reachable) {
    return {
      testId: `${controlType}-${controlId}-unreachable`,
      testName: `Live Reachability & ${controlTitle} Probe`,
      category: controlType === 'ai_governance' ? 'AI Governance' : 'DPDP Technical Audit',
      description: `Attempts live HTTP/TCP verification for control ${controlId}`,
      ...makeOutcome(
        'fail',
        'critical',
        `Target ${intel.baseUrl} unreachable (${homeRes.error || 'no TCP/HTTP response'})`,
        baseEv,
        'Ensure the target URL is online and reachable from the scanner network.'
      ),
    };
  }

  // ── AI GOVERNANCE CONTROLS (1.1 – 7.4) ──────────────────────────────────────
  if (controlType === 'ai_governance') {
    const aiEndpoint = pathProbes['/api/v1/ai/ask'];
    const hasAiRoute = aiEndpoint && aiEndpoint.statusCode !== 404 && aiEndpoint.statusCode !== 0;
    const hasSecretLeak = malwareResults.threatIndicators.some((t) => t.type.includes('Secret'));
    const hasAiDisclosure = /ai[- ]generated|artificial intelligence|automated decision|chatbot|assistant|llm/i.test(corpus);
    const hasRateLimit = penTestResults.find((p) => p.vector.includes('Rate Limiting'))?.status === 'pass';

    switch (controlId) {
      case '1.1':
      case '1.2':
      case '1.3':
      case '1.4': {
        const robots = pathProbes['/robots.txt'];
        const hasAiBotRules = Boolean(robots?.body && /gptbot|ccbot|anthropic|claudebot|google-extended/i.test(robots.body));
        const hasPolicy = pathProbes['/privacy']?.statusCode === 200 || pathProbes['/privacy-policy']?.statusCode === 200;
        const status: TestStatus = hasPolicy || hasAiBotRules ? 'pass' : recon.isApiOnly ? 'info' : 'warning';
        return {
          testId: `ai-${controlId}-gov`,
          testName: 'AI Crawler Policy & Governance Surface Probe',
          category: 'AI Governance & Oversight',
          description: 'Checks robots.txt AI-training directives, governance disclosures, and API metadata',
          ...makeOutcome(
            status,
            'medium',
            hasAiBotRules
              ? 'robots.txt explicitly governs automated AI scraping/crawler agents'
              : hasPolicy
                ? 'Governance/privacy disclosure endpoint accessible; add AI crawler directives in robots.txt'
                : `No AI governance disclosure or robots.txt AI crawler rules detected on ${intel.baseUrl}`,
            [...baseEv, `robots.txt HTTP ${robots?.statusCode || 0}`, `AI crawler rules in robots.txt: ${hasAiBotRules}`],
            'Publish AI governance terms and explicitly specify GPTBot/CCBot directives in /robots.txt.'
          ),
        };
      }
      case '2.1':
      case '2.2':
      case '2.3':
      case '2.4': {
        const corsSafe = penTestResults.find((p) => p.vector.includes('CORS'))?.status === 'pass';
        const vulnCount = vulnResults.filter((v) => v.status === 'detected').length;
        return {
          testId: `ai-${controlId}-risk`,
          testName: 'AI Lifecycle Attack Surface & Exposure Audit',
          category: 'AI Risk Management',
          description: 'Evaluates exposed ports, OWASP flaws, and CORS boundaries protecting AI workloads',
          ...makeOutcome(
            vulnCount === 0 && corsSafe ? 'pass' : 'warning',
            vulnCount > 0 ? 'high' : 'medium',
            `Live attack surface check: ${vulnCount} OWASP issue(s), ${nmapResult.riskySvcPorts.length} risky port(s), CORS ${corsSafe ? 'restricted' : 'permissive'}`,
            [...baseEv, `Open ports: ${nmapResult.openPorts.map((p) => p.port).join(', ') || 'None'}`, `CORS safe: ${corsSafe}`],
            'Isolate AI inference services behind authenticated API gateways with strict CORS allowlists.'
          ),
        };
      }
      case '3.1':
      case '3.2':
      case '3.3':
      case '3.4': {
        const csp = headerResult.headers.find((h) => h.header === 'Content-Security-Policy')?.present;
        return {
          testId: `ai-${controlId}-ethics`,
          testName: 'Automated Decision Transparency & Script Integrity Audit',
          category: 'Fairness & Human Oversight',
          description: 'Audits client scripts, third-party trackers, and CSP controls around AI user interfaces',
          ...makeOutcome(
            csp && recon.externalDomains.length <= 5 ? 'pass' : 'warning',
            'medium',
            `Detected ${recon.externalDomains.length} external script/resource domain(s); CSP is ${csp ? 'enforced' : 'missing'}`,
            [...baseEv, `External domains: ${recon.externalDomains.slice(0, 5).join(', ') || 'None'}`, `CSP present: ${Boolean(csp)}`],
            'Enforce Content-Security-Policy and document human-in-the-loop appeal flows in AI responses.'
          ),
        };
      }
      case '4.1':
      case '4.2':
      case '4.3':
      case '4.4': {
        const piiLeak = /aadhaar|pan card|\b[6-9]\d{9}\b/i.test(homeRes.body);
        const cacheControl = headerStr(homeRes.headers, 'cache-control');
        return {
          testId: `ai-${controlId}-data`,
          testName: 'AI Training / Inference Data Minimization & Cache Probe',
          category: 'AI Data Governance',
          description: 'Inspects Cache-Control headers and public payloads to ensure personal data is not cached or leaked',
          ...makeOutcome(
            !piiLeak && !hasSecretLeak ? 'pass' : 'fail',
            piiLeak || hasSecretLeak ? 'critical' : 'low',
            piiLeak || hasSecretLeak
              ? 'Potential sensitive pattern or key exposure found in live HTTP payload'
              : `No PII or API credential patterns exposed; Cache-Control: ${cacheControl || 'default'}`,
            [...baseEv, `Cache-Control: ${cacheControl || 'not set'}`, `Secret leak indicators: ${hasSecretLeak}`],
            'Enforce Cache-Control: no-store on AI responses and strip PII before sending prompts to LLMs.'
          ),
        };
      }
      case '5.1':
      case '5.2':
      case '5.3':
      case '5.4': {
        const apiDocs = pathProbes['/swagger']?.statusCode === 200 || pathProbes['/api-docs']?.statusCode === 200;
        return {
          testId: `ai-${controlId}-transparency`,
          testName: 'AI Interaction Notice & Model Documentation Probe',
          category: 'AI Transparency',
          description: 'Probes live HTML/API routes for AI usage disclosure and model documentation availability',
          ...makeOutcome(
            hasAiDisclosure || apiDocs ? 'pass' : 'warning',
            'medium',
            hasAiDisclosure
              ? 'AI interaction / automated assistant disclosure terms detected on target'
              : apiDocs
                ? 'API documentation endpoint discovered; add AI limitation notices'
                : 'No explicit AI interaction notice detected on scanned public pages',
            [...baseEv, `AI disclosure keywords found: ${hasAiDisclosure}`, `Swagger/API docs: ${apiDocs}`],
            'Clearly notify users when interacting with AI systems and publish model limitations & accuracy bounds.'
          ),
        };
      }
      case '6.1':
      case '6.2':
      case '6.3':
      case '6.4': {
        const jwtSafe = penTestResults.find((p) => p.vector.includes('JWT'))?.status === 'pass';
        return {
          testId: `ai-${controlId}-security`,
          testName: 'LLM / AI Gateway Security, Key-Leak & Rate-Limit Test',
          category: 'AI Cybersecurity',
          description: 'Tests AI endpoints for credential leaks, JWT bypass protection, and abuse rate-limiting',
          ...makeOutcome(
            hasSecretLeak ? 'fail' : hasRateLimit && jwtSafe ? 'pass' : 'warning',
            hasSecretLeak ? 'critical' : 'high',
            hasSecretLeak
              ? 'CRITICAL: Live AI/Cloud API key leaked in public response!'
              : `AI route detected: ${hasAiRoute} | JWT protected: ${jwtSafe} | Rate limit: ${hasRateLimit}`,
            [
              ...baseEv,
              `AI endpoint (/api/v1/ai/ask): HTTP ${aiEndpoint?.statusCode || 0}`,
              `API Key leakage: ${hasSecretLeak}`,
              `Rate limiting active: ${hasRateLimit}`,
            ],
            'Enforce strict API authentication, input prompt-injection guardrails, and per-user rate limits on AI endpoints.',
            { owaspCategory: 'OWASP LLM01: Prompt Injection & LLM06: Sensitive Information Disclosure' }
          ),
        };
      }
      default: {
        // AI 7.1 – 7.4: Monitoring, Audits, Feedback, Continuous Improvement
        const secTxt = pathProbes['/.well-known/security.txt']?.statusCode === 200 || pathProbes['/security.txt']?.statusCode === 200;
        const contactRoute = pathProbes['/contact']?.statusCode === 200 || pathProbes['/grievance']?.statusCode === 200;
        return {
          testId: `ai-${controlId}-monitor`,
          testName: 'AI Monitoring, Audit Telemetry & User Feedback Probe',
          category: 'AI Continuous Assurance',
          description: 'Checks health telemetry endpoints, security.txt, and user feedback/grievance channels',
          ...makeOutcome(
            pathProbes['/health']?.statusCode === 200 || contactRoute || secTxt ? 'pass' : 'warning',
            'medium',
            `Health endpoint: HTTP ${pathProbes['/health']?.statusCode || 0} | Contact/Feedback route: ${contactRoute} | security.txt: ${secTxt}`,
            [...baseEv, `Health HTTP ${pathProbes['/health']?.statusCode || 0}`, `Feedback route: ${contactRoute}`],
            'Expose authenticated AI telemetry monitoring and embed a user feedback/grievance channel on AI outputs.'
          ),
        };
      }
    }
  }

  // ── DPDP ACT 2023 CONTROLS (1.1 – 7.4) ──────────────────────────────────────
  switch (controlId) {
    case '1.1': {
      const dpoEmailMatch = corpus.match(/[a-z0-9._%+-]*(dpo|privacy|grievance|legal)[a-z0-9._%+-]*@[a-z0-9.-]+\.[a-z]{2,}/i);
      const hasDpoTerm = /data protection officer|\bdpo\b|grievance officer|privacy officer/i.test(corpus);
      return {
        testId: 'dpdp-1.1-dpo',
        testName: 'DPO / Grievance Officer Contact Extraction Test',
        category: 'Section 8(9) & 10(2)(a)',
        description: 'Inspects live website and privacy routes for published DPO/Grievance Officer contact details',
        ...makeOutcome(
          dpoEmailMatch ? 'pass' : hasDpoTerm ? 'warning' : recon.isApiOnly ? 'info' : 'fail',
          'high',
          dpoEmailMatch
            ? `Published privacy/DPO contact detected: ${dpoEmailMatch[0]}`
            : hasDpoTerm
              ? 'DPO/Privacy Officer referenced, but dedicated email address was not detected'
              : recon.isApiOnly
                ? 'Target is a JSON API service — DPO contact should be published on the companion web portal'
                : 'No DPO or Grievance Officer contact detected on homepage or /privacy',
          [...baseEv, `DPO email match: ${dpoEmailMatch?.[0] || 'None'}`, `DPO keyword present: ${hasDpoTerm}`],
          'Publish the designated DPO / Grievance Officer name and email (e.g., dpo@company.com) in the footer and privacy notice.',
          { certInReference: 'CERT-In Directions 2022 — Point of Contact' }
        ),
      };
    }

    case '1.2': {
      const privRes = pathProbes['/privacy']?.statusCode === 200 ? pathProbes['/privacy'] : pathProbes['/privacy-policy'];
      const termsRes = pathProbes['/terms'];
      const hasPriv = Boolean(privRes && privRes.statusCode === 200);
      const keywords = ['personal data', 'consent', 'purpose', 'retention', 'grievance', 'rights'].filter((k) => corpus.includes(k));
      return {
        testId: 'dpdp-1.2-framework',
        testName: 'Public Privacy Governance & Policy Endpoint Test',
        category: 'Section 8 Governance',
        description: 'Verifies live availability and statutory coverage of /privacy, /privacy-policy, and /terms',
        ...makeOutcome(
          hasPriv && keywords.length >= 3 ? 'pass' : hasPriv || termsRes?.statusCode === 200 ? 'warning' : recon.isApiOnly ? 'info' : 'fail',
          'high',
          hasPriv
            ? `Privacy policy reachable (matched ${keywords.length}/6 DPDP governance terms: ${keywords.join(', ')})`
            : `Privacy policy routes (/privacy, /privacy-policy) returned HTTP ${pathProbes['/privacy']?.statusCode || 0}`,
          [...baseEv, `/privacy HTTP ${pathProbes['/privacy']?.statusCode || 0}`, `/terms HTTP ${termsRes?.statusCode || 0}`],
          'Publish an accessible privacy governance policy at /privacy-policy covering DPDP Section 5–14 obligations.'
        ),
      };
    }

    case '1.3': {
      const usersProbe = pathProbes['/api/v1/users'];
      const rbacEnforced = usersProbe && [401, 403].includes(usersProbe.statusCode);
      const usersNotExposed = !usersProbe || usersProbe.statusCode !== 200 || usersProbe.body.includes('id="root"');
      return {
        testId: 'dpdp-1.3-rbac',
        testName: 'Role-Based Access Control (RBAC) Enforcement Probe',
        category: 'Section 8(4) & 8(5)',
        description: 'Tests whether administrative user/role APIs reject unauthenticated callers',
        ...makeOutcome(
          rbacEnforced ? 'pass' : usersNotExposed ? 'pass' : 'fail',
          usersNotExposed ? 'low' : 'critical',
          rbacEnforced
            ? `RBAC enforced: unauthenticated /api/v1/users rejected with HTTP ${usersProbe.statusCode}`
            : usersNotExposed
              ? `Admin user directory not exposed publicly (/api/v1/users HTTP ${usersProbe?.statusCode || 0})`
              : 'CRITICAL: /api/v1/users returned HTTP 200 without authentication!',
          [...baseEv, `GET /api/v1/users -> HTTP ${usersProbe?.statusCode || 0}`],
          'Enforce least-privilege RBAC and reject unauthenticated requests to user/role endpoints with HTTP 401/403.'
        ),
      };
    }

    case '1.4': {
      const secTxt = pathProbes['/.well-known/security.txt']?.statusCode === 200 || pathProbes['/security.txt']?.statusCode === 200;
      const auditProbe = pathProbes['/api/v1/audit-logs'];
      const auditGuarded = auditProbe && [401, 403, 404].includes(auditProbe.statusCode);
      return {
        testId: 'dpdp-1.4-oversight',
        testName: 'Security Governance Contact & Audit Trail Isolation Check',
        category: 'Fiduciary Oversight',
        description: 'Verifies /.well-known/security.txt governance metadata and audit log access protection',
        ...makeOutcome(
          secTxt || auditGuarded ? 'pass' : 'warning',
          'medium',
          `security.txt present: ${secTxt} | Audit endpoint (/api/v1/audit-logs): HTTP ${auditProbe?.statusCode || 0}`,
          [...baseEv, `/.well-known/security.txt HTTP ${pathProbes['/.well-known/security.txt']?.statusCode || 0}`],
          'Publish /.well-known/security.txt and protect executive/audit logs behind authenticated compliance roles.'
        ),
      };
    }

    case '2.1': {
      const hasHindi = /गोपनीयता|निजता|&#x09|lang=["']hi["']/i.test(corpus);
      const hasLangSwitch = /hreflang=|lang-selector|hindi|தமிழ்|తెలుగు|ಕನ್ನಡ|বাংলা/i.test(corpus);
      const hasPrivText = /privacy notice|privacy policy|personal data/i.test(corpus);
      return {
        testId: 'dpdp-2.1-notice',
        testName: 'Multilingual Schedule-8 Privacy Notice Inspection',
        category: 'Section 5(1) & 5(3)',
        description: 'Checks live pages for clear privacy notice and Indian regional language support',
        ...makeOutcome(
          hasPrivText && (hasHindi || hasLangSwitch) ? 'pass' : hasPrivText ? 'warning' : recon.isApiOnly ? 'info' : 'fail',
          'medium',
          hasHindi || hasLangSwitch
            ? 'Privacy notice with multilingual / Schedule-8 language indicator detected'
            : hasPrivText
              ? 'English privacy text detected; regional Schedule-8 language translations not detected'
              : 'No public privacy notice content detected at / or /privacy',
          [...baseEv, `Privacy text: ${hasPrivText}`, `Multilingual/Hindi indicator: ${hasHindi || hasLangSwitch}`],
          'Serve itemized privacy notices in English and Schedule-8 Indian languages per DPDP Section 5(3).'
        ),
      };
    }

    case '2.2':
    case '2.3': {
      const hasConsentUi = /cookie|consent|opt-in|agree|i accept|preference/i.test(corpus);
      const preChecked = /<input[^>]+type=["']checkbox["'][^>]+checked/i.test(homeRes.body);
      return {
        testId: `dpdp-${controlId}-consent`,
        testName: 'Explicit Opt-In Consent & Dark-Pattern Check',
        category: 'Section 6 Consent',
        description: 'Inspects HTML forms/banners for pre-checked consent checkboxes and explicit opt-in controls',
        ...makeOutcome(
          preChecked ? 'fail' : hasConsentUi ? 'pass' : recon.isApiOnly ? 'info' : 'warning',
          preChecked ? 'critical' : 'high',
          preChecked
            ? 'DARK PATTERN DETECTED: Pre-checked checkbox found in HTML — violates DPDP Section 6(1)'
            : hasConsentUi
              ? 'Consent / preference keywords detected with zero pre-checked opt-in boxes'
              : 'No explicit cookie/consent banner detected in initial HTML response',
          [...baseEv, `Pre-checked checkbox detected: ${preChecked}`, `Consent UI references: ${hasConsentUi}`],
          'Never pre-check consent toggles. Record timestamped consent receipts linked to notice version.'
        ),
      };
    }

    case '2.4': {
      const hasWithdraw = /withdraw|opt[- ]?out|unsubscribe|manage preferences|cookie settings|revoke/i.test(corpus);
      return {
        testId: 'dpdp-2.4-withdraw',
        testName: 'Consent Withdrawal & Opt-Out Discoverability Test',
        category: 'Section 6(4)',
        description: 'Scans live site links and text for accessible consent withdrawal / opt-out controls',
        ...makeOutcome(
          hasWithdraw ? 'pass' : recon.isApiOnly ? 'info' : 'warning',
          'medium',
          hasWithdraw
            ? 'Consent withdrawal / preference management link detected in live content'
            : 'No visible consent withdrawal, unsubscribe, or preference center wording detected',
          [...baseEv, `Withdrawal/Opt-Out terms detected: ${hasWithdraw}`],
          'Provide a one-click "Withdraw Consent" / "Privacy Preferences" link equally accessible as giving consent.'
        ),
      };
    }

    case '3.1':
    case '3.2': {
      const excessiveTracking = recon.externalDomains.length > 6;
      const piiInHtml = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(homeRes.body);
      return {
        testId: `dpdp-${controlId}-minimisation`,
        testName: 'Purpose Limitation & Third-Party Data Footprint Audit',
        category: 'Section 8(3) Minimisation',
        description: 'Counts third-party tracking domains and checks public responses for unnecessary PII exposure',
        ...makeOutcome(
          !excessiveTracking ? 'pass' : 'warning',
          excessiveTracking ? 'high' : 'low',
          `Live DOM loads ${recon.externalDomains.length} external domain(s); inline email patterns: ${piiInHtml}`,
          [...baseEv, `External hosts: ${recon.externalDomains.join(', ') || 'None'}`],
          'Eliminate unnecessary third-party tracking SDKs and restrict API payloads strictly to fields required for stated purpose.'
        ),
      };
    }

    case '3.3':
    case '3.4': {
      const cacheControl = headerStr(homeRes.headers, 'cache-control');
      const setCookie = headerStr(homeRes.headers, 'set-cookie');
      const noStoreOrPrivate = /no-store|no-cache|private/i.test(cacheControl);
      return {
        testId: `dpdp-${controlId}-retention`,
        testName: 'Data Retention & HTTP Cache / Cookie Lifetime Audit',
        category: 'Section 8(7) Retention',
        description: 'Inspects Cache-Control and Set-Cookie Max-Age/Expires headers to prevent stale PII retention',
        ...makeOutcome(
          noStoreOrPrivate || !setCookie ? 'pass' : 'warning',
          'medium',
          `Cache-Control: "${cacheControl || 'not set'}" | Cookie retention flags: ${setCookie ? 'present' : 'no persistent cookies issued'}`,
          [...baseEv, `Cache-Control: ${cacheControl || 'missing'}`, `Set-Cookie: ${setCookie ? setCookie.slice(0, 120) : 'none'}`],
          'Set Cache-Control: no-store on sensitive endpoints and enforce automated TTL purge jobs for inactive data.'
        ),
      };
    }

    case '4.1':
    case '4.2':
    case '4.3':
    case '4.4': {
      const portalPaths = ['/dsar', '/data-request', '/grievance', '/contact', '/privacy'];
      const found = portalPaths.filter((p) => pathProbes[p]?.statusCode === 200);
      const hasRightsKeywords = /erasure|delete my data|correction|grievance|data subject|access request/i.test(corpus);
      return {
        testId: `dpdp-${controlId}-rights`,
        testName: 'Data Principal Rights & Grievance Endpoint Discovery',
        category: 'Sections 11–14 Rights',
        description: 'Probes /dsar, /data-request, /grievance, and /contact for live rights fulfillment workflows',
        ...makeOutcome(
          found.length > 0 || hasRightsKeywords ? 'pass' : recon.isApiOnly ? 'info' : 'warning',
          'high',
          found.length > 0
            ? `Accessible rights/grievance endpoints found: ${found.join(', ')}`
            : hasRightsKeywords
              ? 'Data Principal rights wording detected, though dedicated /dsar or /grievance paths returned 404'
              : 'No /dsar, /data-request, or /grievance endpoint discovered',
          [...baseEv, ...portalPaths.map((p) => `${p} -> HTTP ${pathProbes[p]?.statusCode || 0}`)],
          'Publish dedicated self-service /dsar and /grievance endpoints with automated access, correction, and erasure workflows.'
        ),
      };
    }

    case '5.1': {
      const tlsOk = tlsResult.score === 'A+' || tlsResult.score === 'A' || tlsResult.score === 'B';
      const hdrOk = headerResult.overallGrade === 'A' || headerResult.overallGrade === 'B';
      const critPorts = nmapResult.riskySvcPorts.filter((p) => p.risk === 'critical');
      return {
        testId: 'dpdp-5.1-safeguards',
        testName: 'Section 8(5) Technical Safeguards (TLS + Headers + Ports)',
        category: 'Section 8(5) Security',
        description: 'Combines live TLS grade, OWASP security headers, and exposed network port surface',
        ...makeOutcome(
          critPorts.length > 0 || tlsResult.score === 'F' ? 'fail' : tlsOk && hdrOk ? 'pass' : 'warning',
          critPorts.length > 0 ? 'critical' : 'high',
          `TLS: ${tlsResult.score} (${tlsResult.protocol}) | Headers: Grade ${headerResult.overallGrade} | Open Ports: ${nmapResult.openPorts.length} (${critPorts.length} critical)`,
          [
            ...baseEv,
            `TLS cipher: ${tlsResult.cipherSuite}`,
            `Missing headers: ${headerResult.headers.filter((h) => !h.present).map((h) => h.header).join(', ') || 'None'}`,
            `Open ports: ${nmapResult.openPorts.map((p) => `${p.port}/${p.service}`).join(', ') || 'None'}`,
          ],
          'Enforce TLS 1.2+/1.3 with HSTS, deploy all OWASP security headers, and close/firewall database and admin ports.',
          { certInReference: 'DPDP Act Section 8(5) & CERT-In Directions 2022', owaspCategory: 'A02/A05:2021' }
        ),
      };
    }

    case '5.2': {
      const jwtTest = penTestResults.find((p) => p.vector.includes('JWT'));
      const rlTest = penTestResults.find((p) => p.vector.includes('Rate Limiting'));
      const cookieTest = penTestResults.find((p) => p.vector.includes('Cookie'));
      const anyFail = [jwtTest, rlTest, cookieTest].some((t) => t?.status === 'fail');
      const allPass = [jwtTest, rlTest, cookieTest].every((t) => t?.status === 'pass' || t?.status === 'info');
      return {
        testId: 'dpdp-5.2-auth',
        testName: 'Authentication, JWT Validation & Brute-Force Guard Test',
        category: 'Access Control',
        description: 'Evaluates live JWT signature checks, login rate-limiting, and cookie flags',
        ...makeOutcome(
          anyFail ? 'fail' : allPass ? 'pass' : 'warning',
          anyFail ? 'critical' : 'medium',
          `JWT check: ${jwtTest?.status} | Rate limit: ${rlTest?.status} | Cookies: ${cookieTest?.status}`,
          [jwtTest?.finding || '', rlTest?.finding || '', cookieTest?.finding || ''].filter(Boolean),
          'Enforce strict JWT signature verification, MFA, login rate-limiting, and HttpOnly/Secure/SameSite cookie flags.',
          { owaspCategory: 'A07:2021 – Identification and Authentication Failures' }
        ),
      };
    }

    case '5.3':
    case '5.4': {
      const secTxt = pathProbes['/.well-known/security.txt']?.statusCode === 200 || pathProbes['/security.txt']?.statusCode === 200;
      const hasIncidentText = /breach|incident|cert-in|security\.txt|vulnerability disclosure/i.test(corpus);
      return {
        testId: `dpdp-${controlId}-breach`,
        testName: 'Breach Disclosure & CERT-In 6-Hour Readiness Probe',
        category: 'Section 8(6) Breach Reporting',
        description: 'Checks RFC 9116 security.txt disclosure channel and incident contact readiness',
        ...makeOutcome(
          secTxt ? 'pass' : hasIncidentText ? 'warning' : 'warning',
          'high',
          secTxt
            ? 'RFC 9116 security.txt disclosure file is publicly accessible'
            : `No /.well-known/security.txt found; incident policy terms in body: ${hasIncidentText}`,
          [
            ...baseEv,
            `/.well-known/security.txt -> HTTP ${pathProbes['/.well-known/security.txt']?.statusCode || 0}`,
            `/security.txt -> HTTP ${pathProbes['/security.txt']?.statusCode || 0}`,
          ],
          'Publish /.well-known/security.txt (RFC 9116) and maintain automated 6-hour CERT-In / DPBI breach reporting.',
          { certInReference: 'DPDP Act Section 8(6) & CERT-In 6-Hour Notification Rule' }
        ),
      };
    }

    case '6.1':
    case '6.2': {
      const knownTrackers = ['google-analytics.com', 'googletagmanager.com', 'connect.facebook.net', 'hotjar.com', 'mixpanel.com', 'segment.com', 'intercom.io'];
      const detectedTrackers = recon.externalDomains.filter((d) => knownTrackers.some((kt) => d.includes(kt)));
      const corsCheck = penTestResults.find((p) => p.vector.includes('CORS'));
      return {
        testId: `dpdp-${controlId}-vendor`,
        testName: 'Third-Party Sub-Processor & External Origin Audit',
        category: 'Section 8(2) Vendor Risk',
        description: 'Enumerates third-party domains/trackers and tests CORS external data sharing policies',
        ...makeOutcome(
          corsCheck?.status === 'fail' ? 'fail' : detectedTrackers.length > 0 ? 'warning' : 'pass',
          corsCheck?.status === 'fail' ? 'high' : 'medium',
          `Detected ${recon.externalDomains.length} external domain(s) (${detectedTrackers.length} analytics/ad trackers); CORS: ${corsCheck?.status}`,
          [...baseEv, `Trackers: ${detectedTrackers.join(', ') || 'None'}`, corsCheck?.finding || ''],
          'Execute DPDP-compliant DPAs with every external script/API processor and restrict CORS to trusted origins.'
        ),
      };
    }

    case '6.3':
    case '6.4': {
      const mxInfo = recon.mxRecords.slice(0, 3).join(', ') || 'None';
      const externalList = recon.externalDomains.slice(0, 6);
      return {
        testId: `dpdp-${controlId}-xborder`,
        testName: 'Cross-Border Endpoint & Mail-Exchanger Infrastructure Trace',
        category: 'Section 16 Cross-Border',
        description: 'Inspects PTR hostnames, MX mail routing, and external third-party hosts for cross-border exposure',
        ...makeOutcome(
          externalList.length > 4 ? 'warning' : 'pass',
          'medium',
          `PTR: ${recon.reverseHostnames.join(', ') || 'local/unmapped'} | MX: ${mxInfo} | External domains: ${externalList.length}`,
          [...baseEv, `PTR: ${recon.reverseHostnames.join(', ') || 'N/A'}`, `MX: ${mxInfo}`, `External hosts: ${externalList.join(', ') || 'None'}`],
          'Verify all external APIs, CDNs, and mail processors are within MeitY-approved jurisdictions under DPDP Section 16.'
        ),
      };
    }

    case '7.1':
    case '7.2': {
      const detectedVulns = vulnResults.filter((v) => v.status === 'detected');
      const swagger = pathProbes['/swagger']?.statusCode === 200 || pathProbes['/api-docs']?.statusCode === 200;
      return {
        testId: `dpdp-${controlId}-audit`,
        testName: 'OWASP Vulnerability & Exposed API Inventory Audit',
        category: 'Section 10 DPIA & ROPA',
        description: 'Aggregates live OWASP Top 10 probes and checks for unauthenticated API documentation exposure',
        ...makeOutcome(
          detectedVulns.length > 0 ? 'fail' : swagger ? 'warning' : 'pass',
          detectedVulns.length > 0 ? 'critical' : 'low',
          detectedVulns.length > 0
            ? `${detectedVulns.length} OWASP vulnerability indicator(s) detected: ${detectedVulns.map((v) => v.name).join(', ')}`
            : `0 OWASP vulnerabilities detected across 7 probes; Swagger/API-Docs public: ${swagger}`,
          [...baseEv, `Vulnerabilities detected: ${detectedVulns.length}`, `Public Swagger/API-Docs: ${swagger}`],
          'Remediate flagged OWASP findings, authenticate API documentation in production, and link DPIA records.'
        ),
      };
    }

    case '7.3': {
      const spfDmarcOk = intel.isLocalTarget || (recon.hasSpf && recon.hasDmarc);
      return {
        testId: 'dpdp-7.3-phishing',
        testName: 'Employee Phishing & Domain Spoofing Defense (SPF/DMARC)',
        category: 'Organizational Safeguards',
        description: 'Queries DNS TXT records to verify SPF and DMARC protection against employee phishing spoofs',
        ...makeOutcome(
          intel.isLocalTarget ? 'info' : spfDmarcOk ? 'pass' : 'warning',
          'medium',
          intel.isLocalTarget
            ? 'Localhost target — DNS SPF/DMARC checks apply to your public organizational email domain'
            : `SPF configured: ${recon.hasSpf} | DMARC configured: ${recon.hasDmarc}`,
          [...baseEv, `SPF: ${recon.hasSpf}`, `DMARC: ${recon.hasDmarc}`],
          'Publish strict SPF (`-all`) and DMARC (`p=reject`) records and conduct anti-phishing training.'
        ),
      };
    }

    default: {
      // 7.4 — Policies, SOPs & Public Compliance Documentation
      const robots = pathProbes['/robots.txt']?.statusCode === 200;
      const sitemap = pathProbes['/sitemap.xml']?.statusCode === 200;
      const privacy = pathProbes['/privacy']?.statusCode === 200 || pathProbes['/privacy-policy']?.statusCode === 200;
      return {
        testId: `dpdp-${controlId}-docs`,
        testName: 'Public Compliance Documentation & Malware Integrity Check',
        category: 'Governance & SOPs',
        description: 'Verifies public site integrity, malware reputation, robots.txt, and privacy policy availability',
        ...makeOutcome(
          malwareResults.reputationScore < 80 ? 'fail' : privacy || robots || sitemap ? 'pass' : 'warning',
          malwareResults.reputationScore < 80 ? 'critical' : 'low',
          `Malware reputation: ${malwareResults.reputationScore}/100 | robots.txt: ${robots} | sitemap.xml: ${sitemap} | privacy: ${privacy}`,
          [...baseEv, `Malware score: ${malwareResults.reputationScore}/100`, `Discovered routes: ${recon.discoveredEndpoints.map((e) => e.path).join(', ') || 'None'}`],
          'Ensure privacy SOPs are publicly linked, malware checks remain 100/100, and security.txt is published.'
        ),
      };
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN SCAN ENGINE
// ─────────────────────────────────────────────────────────────────────────────
export interface ScanOptions {
  targetUrl: string;
  organizationId: string;
  organizationName: string;
  controls: Array<{ controlId: string; title: string; type?: 'dpdp' | 'ai_governance' }>;
  scanType: 'dpdp' | 'ai_governance' | 'full';
  onProgress?: (progress: number, stage: string, currentControlId?: string) => void;
}

export async function runFullComplianceScan(options: ScanOptions): Promise<FullScanReport> {
  const scanId = `SCAN-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const scanStarted = new Date().toISOString();
  const scanStart = Date.now();

  options.onProgress?.(10, 'Gathering live DNS, HTTP, TLS, port, OWASP & malware telemetry...');
  const intel = await gatherTargetIntel(options.targetUrl);
  options.onProgress?.(65, 'Evaluating per-checklist controls against live telemetry...');

  const controlResults: ControlScanResult[] = [];

  for (let i = 0; i < options.controls.length; i++) {
    const ctrl = options.controls[i];
    const ctrlType: 'dpdp' | 'ai_governance' =
      ctrl.type || (options.scanType === 'ai_governance' ? 'ai_governance' : 'dpdp');
    const ctrlStart = Date.now();

    const { result: outcome, durationMs } = await timed(async () =>
      runControlTechnicalTests(intel, ctrl.controlId, ctrlType, ctrl.title)
    );

    const testResult: TestResult = { ...outcome, durationMs };
    const testResults = [testResult];

    const passed = testResults.filter((t) => t.status === 'pass').length;
    const failed = testResults.filter((t) => t.status === 'fail').length;
    const warnings = testResults.filter((t) => t.status === 'warning').length;
    const errors = testResults.filter((t) => t.status === 'error').length;
    const infos = testResults.filter((t) => t.status === 'info').length;
    const total = testResults.length;

    const complianceScore =
      passed > 0 ? 100 : infos > 0 ? 80 : warnings > 0 ? 55 : 0;

    const overallStatus: TestStatus = failed > 0 ? 'fail' : warnings > 0 ? 'warning' : infos > 0 ? 'info' : 'pass';
    const riskLevel: SeverityLevel =
      failed > 0 && (testResult.severity === 'critical' || testResult.severity === 'high')
        ? testResult.severity
        : failed > 0
          ? 'high'
          : warnings > 0
            ? 'medium'
            : 'low';

    const verdict: ControlScanResult['automatedVerdict'] =
      complianceScore >= 80
        ? 'compliant'
        : complianceScore >= 50
          ? 'partially_compliant'
          : failed > 0
            ? 'non_compliant'
            : 'requires_manual_review';

    const nextSteps = testResult.status !== 'pass' ? [testResult.remediation] : [];

    controlResults.push({
      controlId: ctrl.controlId,
      controlType: ctrlType,
      controlTitle: ctrl.title,
      scanStarted: new Date(ctrlStart).toISOString(),
      scanCompleted: new Date().toISOString(),
      overallStatus,
      tests: testResults,
      summary: { total, passed, failed, warnings, errors },
      complianceScore,
      riskLevel,
      automatedVerdict: verdict,
      nextSteps,
    });
  }

  const allTests = controlResults.flatMap((c) => c.tests);
  const criticalFindings = allTests.filter((t) => t.severity === 'critical' && t.status === 'fail');
  const highFindings = allTests.filter((t) => t.severity === 'high' && t.status === 'fail');

  const overallScore =
    controlResults.length > 0
      ? Math.round(controlResults.reduce((s, c) => s + c.complianceScore, 0) / controlResults.length)
      : 0;

  const totalDurationMs = Math.max(1, Date.now() - scanStart);
  const scanCompleted = new Date().toISOString();

  const { nmapResult, tlsResult, headerResult, vulnResults, malwareResults, recon } = intel;
  const detectedVulns = vulnResults.filter((v) => v.status === 'detected');

  const executiveSummary = `
DPDP Compliance Live Cybersecurity Assessment — ${options.organizationName}

Scan ID: ${scanId}
Target: ${options.targetUrl} (Final: ${recon.finalUrl} | HTTP ${recon.httpStatus || 'Unreachable'} in ${recon.responseTimeMs}ms)
Resolved IPs: ${recon.resolvedIps.join(', ') || 'None'} | Stack: ${recon.serverStack}
Completed: ${new Date().toLocaleDateString('en-IN', { dateStyle: 'full' })}
Overall Compliance Score: ${overallScore}% (${controlResults.filter((c) => c.complianceScore >= 80).length}/${controlResults.length} controls compliant/info)

LIVE INFRASTRUCTURE TELEMETRY:
• TLS Grade: ${tlsResult.score} — ${tlsResult.protocol} (${tlsResult.cipherSuite})
• HTTP Security Headers: Grade ${headerResult.overallGrade} — ${headerResult.missingCritical.length} critical header(s) missing
• Open TCP Ports: ${nmapResult.openPorts.map((p) => `${p.port}/${p.service}`).join(', ') || 'None detected'} (${nmapResult.riskySvcPorts.length} high-risk)
• Malware & DLP Reputation: ${malwareResults.reputationScore}/100 (${malwareResults.signatureMatches} indicator(s))
• Discovered Endpoints: ${recon.discoveredEndpoints.map((e) => e.path).join(', ') || 'None'}

VULNERABILITY FINDINGS:
• ${detectedVulns.length} OWASP vulnerability/vulnerabilities detected across ${vulnResults.length} real probes
• Critical Findings: ${criticalFindings.length} | High Findings: ${highFindings.length}

Report generated in ${(totalDurationMs / 1000).toFixed(2)}s using real-time DNS, TCP, TLS, and HTTP probes.
`.trim();

  options.onProgress?.(100, 'Scan complete!');

  return {
    scanId,
    organizationId: options.organizationId,
    organizationName: options.organizationName,
    targetHost: intel.host,
    targetUrl: options.targetUrl,
    scanType: options.scanType,
    scanStarted,
    scanCompleted,
    totalDurationMs,
    controlResults,
    overallComplianceScore: overallScore,
    criticalFindings,
    highFindings,
    executiveSummary,
    penTestResults: intel.penTestResults,
    nmapScanResults: nmapResult,
    vulnerabilityResults: vulnResults,
    malwareCheckResults: malwareResults,
    tlsAnalysisResult: tlsResult,
    headerAuditResult: headerResult,
    reconSummary: recon,
  };
}
