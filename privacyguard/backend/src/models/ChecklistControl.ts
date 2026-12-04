import mongoose, { Document, Schema, Types } from 'mongoose';

export type ChecklistType = 'dpdp' | 'ai_governance';
export type Difficulty = 'low' | 'medium' | 'high';
export type Applicability = 'applicable' | 'conditional' | 'not_applicable' | 'needs_legal_review';

export interface IIndustryNote {
  industry: string;
  note: string;
}

export interface ILegalRef {
  title: string;
  section?: string;
  sourceUrl?: string;
  type: 'statutory' | 'regulatory' | 'guidance' | 'framework' | 'standard';
  notes?: string;
}

export interface IChecklistControl extends Document {
  _id: Types.ObjectId;
  type: ChecklistType;
  controlId: string;          // e.g. "1.1", "2.3"
  categoryNumber: number;     // e.g. 1, 2, 3
  categoryName: string;       // e.g. "Data Fiduciary Governance"
  itemNumber: string;         // e.g. "1.1"
  title: string;
  explanation: string;
  whyItMatters: string;
  legalBasis: string;
  applicability: Applicability;
  applicabilityNote?: string;
  realWorldExample: string;
  industryNotes: IIndustryNote[];
  implementationSteps: string[];
  evidenceExpected: string[];
  technicalControls: string[];
  suggestedPolicies: string[];
  suggestedDepartment: string;
  suggestedOwner: string;
  difficulty: Difficulty;
  riskIfMissing: string;
  correctiveActions: string[];
  completionCriteria: string;
  reviewFrequency: string;
  legalRefs: ILegalRef[];
  weight: number;
  isCustom: boolean;
  orgId?: Types.ObjectId;    // null = reference control; set = org-specific
  parentControlId?: string;  // for supplementary controls
  isActive: boolean;
  lastReviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const LegalRefSchema = new Schema<ILegalRef>({
  title: { type: String, required: true },
  section: { type: String },
  sourceUrl: { type: String },
  type: {
    type: String,
    enum: ['statutory', 'regulatory', 'guidance', 'framework', 'standard'],
    required: true,
  },
  notes: { type: String },
}, { _id: false });

const IndustryNoteSchema = new Schema<IIndustryNote>({
  industry: { type: String, required: true },
  note: { type: String, required: true },
}, { _id: false });

const ChecklistControlSchema = new Schema<IChecklistControl>(
  {
    type: { type: String, enum: ['dpdp', 'ai_governance'], required: true, index: true },
    controlId: { type: String, required: true, index: true },
    categoryNumber: { type: Number, required: true },
    categoryName: { type: String, required: true },
    itemNumber: { type: String, required: true },
    title: { type: String, required: true },
    explanation: { type: String, required: true },
    whyItMatters: { type: String, required: true },
    legalBasis: { type: String, required: true },
    applicability: {
      type: String,
      enum: ['applicable', 'conditional', 'not_applicable', 'needs_legal_review'],
      default: 'applicable',
    },
    applicabilityNote: { type: String },
    realWorldExample: { type: String, required: true },
    industryNotes: [IndustryNoteSchema],
    implementationSteps: [{ type: String }],
    evidenceExpected: [{ type: String }],
    technicalControls: [{ type: String }],
    suggestedPolicies: [{ type: String }],
    suggestedDepartment: { type: String, required: true },
    suggestedOwner: { type: String, required: true },
    difficulty: { type: String, enum: ['low', 'medium', 'high'], required: true },
    riskIfMissing: { type: String, required: true },
    correctiveActions: [{ type: String }],
    completionCriteria: { type: String, required: true },
    reviewFrequency: { type: String, required: true },
    legalRefs: [LegalRefSchema],
    weight: { type: Number, default: 1 },
    isCustom: { type: Boolean, default: false },
    orgId: { type: Schema.Types.ObjectId, ref: 'Organization', default: null },
    parentControlId: { type: String },
    isActive: { type: Boolean, default: true },
    lastReviewedAt: { type: Date },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, transform: (_doc, ret: any) => { delete ret.__v; return ret; } },
  }
);

ChecklistControlSchema.index({ type: 1, controlId: 1, orgId: 1 }, { unique: true });
ChecklistControlSchema.index({ type: 1, categoryNumber: 1 });
ChecklistControlSchema.index({ orgId: 1, isCustom: 1 });

export const ChecklistControl = mongoose.model<IChecklistControl>('ChecklistControl', ChecklistControlSchema);
