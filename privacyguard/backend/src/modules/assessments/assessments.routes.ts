import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requirePermission, requireOrgScope } from '../../middleware/rbac';
import { asyncHandler } from '../../middleware/errorHandler';
import {
  listAssessments,
  createAssessment,
  getAssessment,
  updateAssessmentStatus,
  getDashboardStats,
  listResponses,
  getResponse,
  updateResponse,
  submitAssessment,
  approveResponse,
  rejectResponse,
} from './assessments.controller';

const router = Router();

router.use(authenticate, requireOrgScope);

// Assessment CRUD
router.get('/', requirePermission('assessments_view'), asyncHandler(listAssessments));
router.post('/', requirePermission('assessments_create'), asyncHandler(createAssessment));
router.get('/dashboard', requirePermission('assessments_view'), asyncHandler(getDashboardStats));
router.get('/:assessmentId', requirePermission('assessments_view'), asyncHandler(getAssessment));
router.patch('/:assessmentId/status', requirePermission('assessments_manage'), asyncHandler(updateAssessmentStatus));
router.post('/:assessmentId/submit', requirePermission('responses_answer'), asyncHandler(submitAssessment));

// Response management
router.get('/:assessmentId/responses', requirePermission('assessments_view'), asyncHandler(listResponses));
router.get('/:assessmentId/responses/:controlId', requirePermission('assessments_view'), asyncHandler(getResponse));
router.put('/:assessmentId/responses/:controlId', requirePermission('responses_answer'), asyncHandler(updateResponse));
router.post('/:assessmentId/responses/:controlId/approve', requirePermission('responses_approve'), asyncHandler(approveResponse));
router.post('/:assessmentId/responses/:controlId/reject', requirePermission('responses_approve'), asyncHandler(rejectResponse));

export { router as assessmentsRouter };
