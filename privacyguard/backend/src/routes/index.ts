import { Router } from 'express';
import { authRouter } from '../modules/auth/auth.routes';
import { organizationsRouter } from '../modules/organizations/organizations.routes';
import { usersRouter } from '../modules/users/users.routes';
import { checklistsRouter } from '../modules/checklists/checklists.routes';
import { assessmentsRouter } from '../modules/assessments/assessments.routes';
import { evidenceRouter } from '../modules/evidence/evidence.routes';
import { risksRouter } from '../modules/risks/risks.routes';
import { remediationRouter } from '../modules/remediation/remediation.routes';
import { legalRefsRouter } from '../modules/legal-references/legal-refs.routes';
import { reportsRouter } from '../modules/reports/reports.routes';
import { notificationsRouter } from '../modules/notifications/notifications.routes';
import { auditRouter } from '../modules/audit/audit.routes';
import { aiAssistantRouter } from '../modules/ai-assistant/ai-assistant.routes';
import { cybersecurityRouter } from '../modules/cybersecurity/cybersecurity.routes';
import { networkDefenseRouter } from '../modules/network-defense/network-defense.routes';

const router = Router();

router.use('/auth', authRouter);
router.use('/organizations', organizationsRouter);
router.use('/users', usersRouter);
router.use('/checklists', checklistsRouter);
router.use('/assessments', assessmentsRouter);
router.use('/evidence', evidenceRouter);
router.use('/risks', risksRouter);
router.use('/tasks', remediationRouter);
router.use('/legal-refs', legalRefsRouter);
router.use('/reports', reportsRouter);
router.use('/notifications', notificationsRouter);
router.use('/audit-logs', auditRouter);
router.use('/ai', aiAssistantRouter);
router.use('/cybersecurity', cybersecurityRouter);
router.use('/network', networkDefenseRouter);

export { router as apiRouter };
