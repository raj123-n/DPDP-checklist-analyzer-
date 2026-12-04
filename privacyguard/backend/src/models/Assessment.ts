import mongoose, { Document, Schema, Types } from 'mongoose';

export type AssessmentStatus = 'draft' | 'active' | 'under_review' | 'completed' | 'archived';
export type AssessmentType = 'dpdp' | 'ai_governance' | 'combined';

export interface IAssessmentPeriod {
  startDate: Date;
  endDate: Date;
}

export interface IAssessment extends Document {
  _id: Types.ObjectId;
  orgId: Types.ObjectId;
  name: string;
  type: AssessmentType;
  scope: string;
  businessUnits: string[];
  period: IAssessmentPeriod;
  status: AssessmentStatus;
  description?: string;
  createdBy: Types.ObjectId;
  submittedBy?: Types.ObjectId;
  submittedAt?: Date;
  reviewedBy?: Types.ObjectId;
  reviewedAt?: Date;
  approvedBy?: Types.ObjectId;
  approvedAt?: Date;
  totalControls: number;
  implementedCount: number;
  inProgressCount: number;
  notImplementedCount: number;
  naCount: number;
  needsReviewCount: number;
  readinessScore?: number;
  createdAt: Date;
  updatedAt: Date;
}

const AssessmentSchema = new Schema<IAssessment>(
  {
    orgId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ['dpdp', 'ai_governance', 'combined'], required: true },
    scope: { type: String, required: true },
    businessUnits: [{ type: String }],
    period: {
      startDate: { type: Date, required: true },
      endDate: { type: Date, required: true },
    },
    status: {
      type: String,
      enum: ['draft', 'active', 'under_review', 'completed', 'archived'],
      default: 'draft',
      index: true,
    },
    description: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    submittedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    submittedAt: { type: Date },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: { type: Date },
    approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    approvedAt: { type: Date },
    totalControls: { type: Number, default: 0 },
    implementedCount: { type: Number, default: 0 },
    inProgressCount: { type: Number, default: 0 },
    notImplementedCount: { type: Number, default: 0 },
    naCount: { type: Number, default: 0 },
    needsReviewCount: { type: Number, default: 0 },
    readinessScore: { type: Number },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, transform: (_doc, ret: any) => { delete ret.__v; return ret; } },
  }
);

AssessmentSchema.index({ orgId: 1, status: 1 });
AssessmentSchema.index({ orgId: 1, createdAt: -1 });

export const Assessment = mongoose.model<IAssessment>('Assessment', AssessmentSchema);
