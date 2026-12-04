import { Router, Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../../utils/jwt';
import { asyncHandler } from '../../middleware/errorHandler';
import { successResponse, errorResponse } from '../../utils/response';
import { logger } from '../../utils/logger';
import {
  runFullComplianceScan,
  runNmapScan,
  runTLSAnalysis,
  runHeaderAudit,
  runVulnerabilityAssessment,
  runPenetrationTests,
  runMalwareCheck,
  ScanOptions,
  FullScanReport,
} from './cybersecurity.engine';

const router = Router();

// Optional authentication middleware:
// Uses authenticated user session if present, or provides default compliance auditor context
function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  try {
    let token = req.cookies?.access_token;
    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (token) {
      req.user = verifyAccessToken(token);
    } else {
      req.user = {
        userId: 'audit-user-001',
        orgId: 'org-001',
        email: 'compliance@privacyguard.io',
        role: 'compliance_officer',
      };
    }
  } catch {
    req.user = {
      userId: 'audit-user-001',
      orgId: 'org-001',
      email: 'compliance@privacyguard.io',
      role: 'compliance_officer',
    };
  }
  next();
}

router.use(optionalAuth);

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/v1/cybersecurity/scan — Run full per-checklist compliance scan
// ─────────────────────────────────────────────────────────────────────────────
router.post(
  '/scan',
  asyncHandler(async (req: Request, res: Response) => {
    const { targetUrl, controls, scanType, organizationName } = req.body;

    if (!targetUrl || typeof targetUrl !== 'string') {
      errorResponse(res, 'targetUrl is required', 422);
      return;
    }

    // Validate URL
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(targetUrl);
      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        errorResponse(res, 'Only http:// and https:// URLs are supported', 422);
        return;
      }
    } catch {
      errorResponse(res, 'Invalid targetUrl — must be a valid http/https URL', 422);
      return;
    }

    if (!Array.isArray(controls) || controls.length === 0) {
      errorResponse(res, 'controls array is required with at least one control', 422);
      return;
    }

    const orgId = req.user?.orgId || 'org-001';

    logger.info(`[CyberScan] Starting scan for org ${orgId} against ${targetUrl}`);

    const scanOptions: ScanOptions = {
      targetUrl,
      organizationId: String(orgId),
      organizationName: organizationName || 'Acme Technologies & FinTech Pvt Ltd',
      controls: controls.map((c: { controlId: string; title: string; type?: 'dpdp' | 'ai_governance' }) => ({
        controlId: String(c.controlId),
        title: String(c.title || c.controlId),
        type: c.type,
      })),
      scanType: (scanType as 'dpdp' | 'ai_governance' | 'full') || 'dpdp',
    };

    const report: FullScanReport = await runFullComplianceScan(scanOptions);

    logger.info(`[CyberScan] Completed scan ${report.scanId} in ${report.totalDurationMs}ms. Score: ${report.overallComplianceScore}%`);

    successResponse(res, report, `Cybersecurity compliance scan completed. Score: ${report.overallComplianceScore}%`);
  })
);

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/v1/cybersecurity/nmap — Network port scan
// ─────────────────────────────────────────────────────────────────────────────
router.post(
  '/nmap',
  asyncHandler(async (req: Request, res: Response) => {
    const { host } = req.body;
    if (!host || typeof host !== 'string') {
      errorResponse(res, 'host is required', 422);
      return;
    }
    logger.info(`[Nmap] Scanning host: ${host}`);
    const result = await runNmapScan(host);
    successResponse(res, result, 'Port scan completed');
  })
);

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/v1/cybersecurity/tls — TLS/SSL analysis
// ─────────────────────────────────────────────────────────────────────────────
router.post(
  '/tls',
  asyncHandler(async (req: Request, res: Response) => {
    const { host, port } = req.body;
    if (!host || typeof host !== 'string') {
      errorResponse(res, 'host is required', 422);
      return;
    }
    const result = await runTLSAnalysis(host, port ? parseInt(port) : 443);
    successResponse(res, result, 'TLS analysis completed');
  })
);

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/v1/cybersecurity/headers — HTTP security header audit
// ─────────────────────────────────────────────────────────────────────────────
router.post(
  '/headers',
  asyncHandler(async (req: Request, res: Response) => {
    const { url } = req.body;
    if (!url || typeof url !== 'string') {
      errorResponse(res, 'url is required', 422);
      return;
    }
    const result = await runHeaderAudit(url);
    successResponse(res, result, 'Security header audit completed');
  })
);

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/v1/cybersecurity/vulnerability — Vulnerability assessment
// ─────────────────────────────────────────────────────────────────────────────
router.post(
  '/vulnerability',
  asyncHandler(async (req: Request, res: Response) => {
    const { url } = req.body;
    if (!url || typeof url !== 'string') {
      errorResponse(res, 'url is required', 422);
      return;
    }
    const results = await runVulnerabilityAssessment(url);
    successResponse(res, results, 'Vulnerability assessment completed');
  })
);

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/v1/cybersecurity/pentest — Penetration test
// ─────────────────────────────────────────────────────────────────────────────
router.post(
  '/pentest',
  asyncHandler(async (req: Request, res: Response) => {
    const { url } = req.body;
    if (!url || typeof url !== 'string') {
      errorResponse(res, 'url is required', 422);
      return;
    }
    const results = await runPenetrationTests(url);
    successResponse(res, results, 'Penetration test completed');
  })
);

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/v1/cybersecurity/malware — Malware & threat check
// ─────────────────────────────────────────────────────────────────────────────
router.post(
  '/malware',
  asyncHandler(async (req: Request, res: Response) => {
    const { url } = req.body;
    if (!url || typeof url !== 'string') {
      errorResponse(res, 'url is required', 422);
      return;
    }
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(url);
    } catch {
      errorResponse(res, 'Invalid URL', 422);
      return;
    }
    const result = await runMalwareCheck(parsedUrl.hostname, url);
    successResponse(res, result, 'Malware check completed');
  })
);

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/v1/cybersecurity/capabilities — List available scan capabilities
// ─────────────────────────────────────────────────────────────────────────────
router.get(
  '/capabilities',
  asyncHandler(async (_req: Request, res: Response) => {
    successResponse(res, {
      tools: [
        {
          id: 'nmap',
          name: 'Network Port Scanner (Nmap-style)',
          description: 'TCP port scan of 18 common service ports to identify exposed network attack surface',
          standards: ['CERT-In Directions 2022', 'NIST SP 800-115', 'PCI DSS Req 11.2'],
          riskLevel: 'critical',
        },
        {
          id: 'tls',
          name: 'TLS/SSL Analysis',
          description: 'Analyzes TLS protocol version, cipher suite, certificate validity, and HSTS/PFS configuration',
          standards: ['CERT-In Directions 2022', 'NIST SP 800-52', 'OWASP ASVS V9'],
          riskLevel: 'high',
        },
        {
          id: 'headers',
          name: 'HTTP Security Header Audit',
          description: 'Verifies presence of HSTS, CSP, X-Frame-Options, Referrer-Policy, and other OWASP-required headers',
          standards: ['OWASP Top 10 A05:2021', 'CERT-In', 'Mozilla Observatory'],
          riskLevel: 'high',
        },
        {
          id: 'vulnerability',
          name: 'Vulnerability Assessment (OWASP)',
          description: 'Tests for SQL injection, XSS, CSRF, open redirects, directory traversal, and information disclosure',
          standards: ['OWASP Top 10', 'CWE/SANS Top 25', 'CERT-In VAPT'],
          riskLevel: 'critical',
        },
        {
          id: 'pentest',
          name: 'Penetration Testing Vectors',
          description: 'Tests CORS misconfiguration, JWT bypass, rate limiting, cookie security flags, and HTTP method abuse',
          standards: ['OWASP Testing Guide v4', 'PTES', 'CERT-In Ethical Hacking'],
          riskLevel: 'critical',
        },
        {
          id: 'malware',
          name: 'Malware & Threat Intelligence Check',
          description: 'Scans for webshells, drive-by downloads, cryptojacking scripts, and threat indicators',
          standards: ['CERT-In Incident Response', 'NCIIPC Guidelines', 'STIX/TAXII'],
          riskLevel: 'critical',
        },
        {
          id: 'per-control',
          name: 'Per-Checklist Control Security Tests',
          description: 'Automated technical tests mapped 1:1 to each DPDP checklist control (DPO verification, consent mechanism, DSAR portal, data exposure, etc.)',
          standards: ['DPDP Act 2023', 'CERT-In Directions 2022', 'ISO 27001'],
          riskLevel: 'high',
        },
      ],
      disclaimer: 'All tests are passive/non-destructive. Only safe read-only HTTP probes are used. No data is modified on target systems. Results require qualified security professional review.',
    });
  })
);

export { router as cybersecurityRouter };
