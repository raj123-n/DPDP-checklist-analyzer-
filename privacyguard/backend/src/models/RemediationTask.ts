import mongoose, { Document, Schema, Types } from 'mongoose';

export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done' | 'blocked' | 'cancelled';
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';

export interface ITaskComment {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  text: string;
  createdAt: Date;
}

export interface IRemediationTask extends Document {
  _id: Types.ObjectId;
  orgId: Types.ObjectId;
  assessmentId: Types.ObjectId;
  controlId: string;
  findingId?: Types.ObjectId;
  title: string;
  description: string;
  steps: string[];
  priority: TaskPriority;
  assignedTo?: Types.ObjectId;
  department?: string;
  startDate?: Date;
  dueDate?: Date;
  estimatedEffortHours?: number;
  dependencies: Types.ObjectId[];
  documents: string[];
  status: TaskStatus;
  reviewerSignOff?: Types.ObjectId;
  reviewedAt?: Date;
  closureEvidence?: string;
  comments: ITaskComment[];
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const TaskCommentSchema = new Schema<ITaskComment>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
}, { _id: true });

const RemediationTaskSchema = new Schema<IRemediationTask>(
  {
    orgId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    assessmentId: { type: Schema.Types.ObjectId, ref: 'Assessment', required: true, index: true },
    controlId: { type: String, required: true },
    findingId: { type: Schema.Types.ObjectId, ref: 'RiskFinding' },
    title: { type: String, required: true },
    description: { type: String, required: true },
    steps: [{ type: String }],
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
    department: { type: String },
    startDate: { type: Date },
    dueDate: { type: Date, index: true },
    estimatedEffortHours: { type: Number },
    dependencies: [{ type: Schema.Types.ObjectId, ref: 'RemediationTask' }],
    documents: [{ type: String }],
    status: {
      type: String,
      enum: ['todo', 'in_progress', 'review', 'done', 'blocked', 'cancelled'],
      default: 'todo',
      index: true,
    },
    reviewerSignOff: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: { type: Date },
    closureEvidence: { type: String },
    comments: [TaskCommentSchema],
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, transform: (_doc, ret: any) => { delete ret.__v; return ret; } },
  }
);

RemediationTaskSchema.index({ orgId: 1, status: 1 });
RemediationTaskSchema.index({ orgId: 1, assignedTo: 1 });
RemediationTaskSchema.index({ orgId: 1, dueDate: 1 });

export const RemediationTask = mongoose.model<IRemediationTask>('RemediationTask', RemediationTaskSchema);
