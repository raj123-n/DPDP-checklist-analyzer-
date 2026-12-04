import mongoose, { Document, Schema, Types } from 'mongoose';

export type EvidenceReviewStatus = 'pending' | 'approved' | 'rejected' | 'expired';

export interface IEvidenceVersion {
  version: number;
  filename: string;
  storagePath: string;
  uploadedBy: Types.ObjectId;
  uploadedAt: Date;
  size: number;
  notes?: string;
}

export interface IEvidence extends Document {
  _id: Types.ObjectId;
  orgId: Types.ObjectId;
  assessmentId?: Types.ObjectId;
  responseId?: Types.ObjectId;
  controlId?: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  storagePath: string;
  description: string;
  documentType: string;
  isMetadataOnly: boolean;
  metadataRef?: string;
  ownerId: Types.ObjectId;
  reviewerId?: Types.ObjectId;
  reviewStatus: EvidenceReviewStatus;
  reviewDate?: Date;
  reviewNotes?: string;
  expiryDate?: Date;
  version: number;
  versionHistory: IEvidenceVersion[];
  tags: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const EvidenceVersionSchema = new Schema<IEvidenceVersion>({
  version: { type: Number, required: true },
  filename: { type: String, required: true },
  storagePath: { type: String, required: true },
  uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  uploadedAt: { type: Date, default: Date.now },
  size: { type: Number, required: true },
  notes: { type: String },
}, { _id: false });

const EvidenceSchema = new Schema<IEvidence>(
  {
    orgId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    assessmentId: { type: Schema.Types.ObjectId, ref: 'Assessment', index: true },
    responseId: { type: Schema.Types.ObjectId, ref: 'AssessmentResponse' },
    controlId: { type: String, index: true },
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    storagePath: { type: String, required: true },
    description: { type: String, required: true },
    documentType: { type: String, required: true },
    isMetadataOnly: { type: Boolean, default: false },
    metadataRef: { type: String },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    reviewerId: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'expired'],
      default: 'pending',
    },
    reviewDate: { type: Date },
    reviewNotes: { type: String },
    expiryDate: { type: Date },
    version: { type: Number, default: 1 },
    versionHistory: [EvidenceVersionSchema],
    tags: [{ type: String }],
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: any) => {
        // Never expose storage path in API responses
        delete ret.storagePath;
        delete ret.__v;
        return ret;
      },
    },
  }
);

EvidenceSchema.index({ orgId: 1, assessmentId: 1 });
EvidenceSchema.index({ orgId: 1, controlId: 1 });
EvidenceSchema.index({ orgId: 1, reviewStatus: 1 });

export const Evidence = mongoose.model<IEvidence>('Evidence', EvidenceSchema);
