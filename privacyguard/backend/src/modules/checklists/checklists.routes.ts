import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requirePermission } from '../../middleware/rbac';
import { asyncHandler } from '../../middleware/errorHandler';
import {
  listControls,
  getControl,
  getControlsByCategory,
  createCustomControl,
  updateControl,
} from './checklists.controller';

const router = Router();

router.use(authenticate);

// Get all controls of a type (dpdp | ai_governance)
router.get('/:type/controls', requirePermission('assessments_view'), asyncHandler(listControls));

// Get controls grouped by category
router.get('/:type/categories', requirePermission('assessments_view'), asyncHandler(getControlsByCategory));

// Get a single control with full explanation
router.get('/:type/controls/:controlId', requirePermission('assessments_view'), asyncHandler(getControl));

// Create org-specific supplementary control
router.post('/:type/controls', requirePermission('checklists_admin'), asyncHandler(createCustomControl));

// Update a control (only custom org controls, not the 56 reference ones)
router.put('/:type/controls/:controlId', requirePermission('checklists_admin'), asyncHandler(updateControl));

export { router as checklistsRouter };
