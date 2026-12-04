import { Router } from 'express';
import { requireStrictAuth } from '../../middleware/authenticate';
import { requirePermission, requireOrgScope } from '../../middleware/rbac';
import { asyncHandler } from '../../middleware/errorHandler';
import {
  listUsers,
  createUser,
  getUser,
  updateUser,
  deactivateUser,
  resetUserPassword,
} from './users.controller';

const router = Router();

router.use(requireStrictAuth, requireOrgScope);

router.get('/', requirePermission('users_view'), asyncHandler(listUsers));
router.post('/', requirePermission('users_manage'), asyncHandler(createUser));
router.get('/:userId', requirePermission('users_view'), asyncHandler(getUser));
router.put('/:userId', requirePermission('users_manage'), asyncHandler(updateUser));
router.delete('/:userId', requirePermission('users_manage'), asyncHandler(deactivateUser));
router.post('/:userId/reset-password', requirePermission('users_manage'), asyncHandler(resetUserPassword));

export { router as usersRouter };
