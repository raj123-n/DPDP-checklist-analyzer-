import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ILegalReference extends Document {
  _id: Types.ObjectId;
  title: string;
  shortTitle?: string;
  sourceUrl?: string;
  documentType:
    | 'act'
    | 'rules'
    | 'notification'
    | 'guidance'
    | 'circular'
    | 'framework'
    | 'standard'
    | 'other';
  publicationDate?: Date;
  effectiveDate?: Date;
  lastVerifiedDate?: Date;
  verifiedBy?: Types.ObjectId;
  status: 'enacted' | 'notified' | 'in_force' | 'proposed' | 'guidance' | 'recommended_practice';
  provisions: string[];
  relatedControlIds: string[];
  version: number;
  requiresReview: boolean;
  reviewNotes?: string;
  jurisdiction: 'india' | 'international' | 'global';
  framework?: string;
  notes?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const LegalReferenceSchema = new Schema<ILegalReference>(
  {
    title: { type: String, required: true },
    shortTitle: { type: String },
    sourceUrl: { type: String },
    documentType: {
      type: String,
      enum: ['act', 'rules', 'notification', 'guidance', 'circular', 'framework', 'standard', 'other'],
      required: true,
    },
    publicationDate: { type: Date },
    effectiveDate: { type: Date },
    lastVerifiedDate: { type: Date },
    verifiedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    status: {
      type: String,
      enum: ['enacted', 'notified', 'in_force', 'proposed', 'guidance', 'recommended_practice'],
      required: true,
    },
    provisions: [{ type: String }],
    relatedControlIds: [{ type: String }],
    version: { type: Number, default: 1 },
    requiresReview: { type: Boolean, default: false },
    reviewNotes: { type: String },
    jurisdiction: {
      type: String,
      enum: ['india', 'international', 'global'],
      default: 'india',
    },
    framework: { type: String },
    notes: { type: String },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, transform: (_doc, ret: any) => { delete ret.__v; return ret; } },
  }
);

LegalReferenceSchema.index({ documentType: 1, status: 1 });
LegalReferenceSchema.index({ relatedControlIds: 1 });

export const LegalReference = mongoose.model<ILegalReference>('LegalReference', LegalReferenceSchema);
