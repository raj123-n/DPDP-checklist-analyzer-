import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requirePermission, requireOrgScope } from '../../middleware/rbac';
import { asyncHandler } from '../../middleware/errorHandler';
import { Request, Response } from 'express';
import { Notification } from '../../models/Notification';
import { successResponse, errorResponse } from '../../utils/response';

const router = Router();
router.use(authenticate, requireOrgScope);

router.get('/', requirePermission('notifications_view'), asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user?.userId;
  const page = parseInt(req.query.page as string || '1', 10);
  const limit = parseInt(req.query.limit as string || '20', 10);
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = { userId };
  if (req.query.isRead !== undefined) filter.isRead = req.query.isRead === 'true';

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }),
    Notification.countDocuments(filter),
    Notification.countDocuments({ userId, isRead: false }),
  ]);

  successResponse(res, { notifications, unreadCount }, undefined, 200, {
    page, limit, total, totalPages: Math.ceil(total / limit),
  });
}));

router.post('/:notificationId/read', requirePermission('notifications_view'), asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user?.userId;
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.notificationId, userId },
    { $set: { isRead: true } },
    { new: true }
  );
  if (!notification) { errorResponse(res, 'Notification not found', 404); return; }
  successResponse(res, notification);
}));

router.post('/read-all', requirePermission('notifications_view'), asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user?.userId;
  await Notification.updateMany({ userId, isRead: false }, { $set: { isRead: true } });
  successResponse(res, null, 'All notifications marked as read');
}));

export { router as notificationsRouter };
