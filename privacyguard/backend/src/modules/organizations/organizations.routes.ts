import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requirePermission, requireOrgScope } from '../../middleware/rbac';
import { asyncHandler } from '../../middleware/errorHandler';
import {
  createOrganization,
  getOrganization,
  updateOrganization,
  listOrganizations,
  completeOnboarding,
  uploadLogo,
} from './organizations.controller';
import multer from 'multer';
import path from 'path';
import { config } from '../../config';
import { v4 as uuidv4 } from 'uuid';

const storage = multer.diskStorage({
  destination: config.upload.dir + '/logos',
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `logo-${uuidv4()}${ext}`);
  },
});

const logoUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB for logos
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp'];
    cb(null, allowed.includes(file.mimetype));
  },
});

const router = Router();

router.use(authenticate);

// Super admin can list all orgs
router.get('/', requirePermission('org_manage'), asyncHandler(listOrganizations));

// Create organization (super admin or first-time onboarding)
router.post('/', requirePermission('org_manage'), asyncHandler(createOrganization));

// Get specific organization
router.get('/:orgId', requireOrgScope, requirePermission('org_view'), asyncHandler(getOrganization));

// Update organization settings
router.put('/:orgId', requireOrgScope, requirePermission('org_manage'), asyncHandler(updateOrganization));

// Complete onboarding wizard
router.post('/:orgId/complete-onboarding', requireOrgScope, requirePermission('org_manage'), asyncHandler(completeOnboarding));

// Upload logo
router.post('/:orgId/logo', requireOrgScope, requirePermission('org_manage'), logoUpload.single('logo'), asyncHandler(uploadLogo));

export { router as organizationsRouter };
