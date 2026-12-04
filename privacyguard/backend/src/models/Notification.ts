import mongoose, { Document, Schema, Types } from 'mongoose';

export interface INotification extends Document {
  _id: Types.ObjectId;
  orgId: Types.ObjectId;
  userId: Types.ObjectId;
  type:
    | 'task_assigned'
    | 'task_overdue'
    | 'evidence_review'
    | 'assessment_submitted'
    | 'control_approved'
    | 'control_rejected'
    | 'finding_created'
    | 'task_completed'
    | 'system';
  title: string;
  message: string;
  isRead: boolean;
  relatedResourceType?: string;
  relatedResourceId?: string;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    orgId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: [
        'task_assigned',
        'task_overdue',
        'evidence_review',
        'assessment_submitted',
        'control_approved',
        'control_rejected',
        'finding_created',
        'task_completed',
        'system',
      ],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false, index: true },
    relatedResourceType: { type: String },
    relatedResourceId: { type: String },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    toJSON: { virtuals: true, transform: (_doc, ret: any) => { delete ret.__v; return ret; } },
  }
);

NotificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });

export const Notification = mongoose.model<INotification>('Notification', NotificationSchema);
