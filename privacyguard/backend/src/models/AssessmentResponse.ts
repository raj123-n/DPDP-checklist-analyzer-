import mongoose, { Document, Schema, Types } from 'mongoose';

export type ResponseStatus = 'yes' | 'in_progress' | 'no' | 'na' | 'needs_review';
export type RiskRating = 'low' | 'medium' | 'high' | 'critical';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface IResponseHistory {
  changedBy: Types.ObjectId;
  changedAt: Date;
  previousStatus?: ResponseStatus;
  newStatus?: ResponseStatus;
  comment: string;
  action: string;
}

export interface IException {
  reason: string;
  requestedBy: Types.ObjectId;
  requestedAt: Date;
  approvedBy?: Types.ObjectId;
  approvedAt?: Date;
  approvalStatus: ApprovalStatus;
  reviewerComment?: string;
}

export interface IAssessmentResponse extends Document {
  _id: Types.ObjectId;
  assessmentId: Types.ObjectId;
  orgId: Types.ObjectId;
  controlId: string;
  controlType: 'dpdp' | 'ai_governance';
  status: ResponseStatus;
  comments: string;
  evidenceIds: Types.ObjectId[];
  ownerId?: Types.ObjectId;
  department?: string;
  targetDate?: Date;
  nextReviewDate?: Date;
  riskRating?: RiskRating;
  reviewerComments?: string;
  approvalStatus: ApprovalStatus;
  naJustification?: string;
  exceptions: IException[];
  history: IResponseHistory[];
  lastUpdatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ResponseHistorySchema = new Schema<IResponseHistory>({
  changedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  changedAt: { type: Date, default: Date.now },
  previousStatus: { type: String },
  newStatus: { type: String },
  comment: { type: String, default: '' },
  action: { type: String, required: true },
}, { _id: false });

const ExceptionSchema = new Schema<IException>({
  reason: { type: String, required: true },
  requestedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  requestedAt: { type: Date, default: Date.now },
  approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  approvedAt: { type: Date },
  approvalStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
  reviewerComment: { type: String },
}, { _id: true });

const AssessmentResponseSchema = new Schema<IAssessmentResponse>(
  {
    assessmentId: { type: Schema.Types.ObjectId, ref: 'Assessment', required: true, index: true },
    orgId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    controlId: { type: String, required: true },
    controlType: { type: String, enum: ['dpdp', 'ai_governance'], required: true },
    status: {
      type: String,
      enum: ['yes', 'in_progress', 'no', 'na', 'needs_review'],
      default: 'needs_review',
    },
    comments: { type: String, default: '' },
    evidenceIds: [{ type: Schema.Types.ObjectId, ref: 'Evidence' }],
    ownerId: { type: Schema.Types.ObjectId, ref: 'User' },
    department: { type: String },
    targetDate: { type: Date },
    nextReviewDate: { type: Date },
    riskRating: { type: String, enum: ['low', 'medium', 'high', 'critical'] },
    reviewerComments: { type: String },
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    naJustification: { type: String },
    exceptions: [ExceptionSchema],
    history: [ResponseHistorySchema],
    lastUpdatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, transform: (_doc, ret: any) => { delete ret.__v; return ret; } },
  }
);

// Unique per assessment + control
AssessmentResponseSchema.index({ assessmentId: 1, controlId: 1 }, { unique: true });
AssessmentResponseSchema.index({ orgId: 1, controlId: 1 });
AssessmentResponseSchema.index({ assessmentId: 1, status: 1 });

export const AssessmentResponse = mongoose.model<IAssessmentResponse>(
  'AssessmentResponse',
  AssessmentResponseSchema
);
