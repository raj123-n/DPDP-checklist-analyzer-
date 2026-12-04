import mongoose, { Document, Schema, Types } from 'mongoose';

export type Industry =
  | 'it'
  | 'healthcare'
  | 'banking'
  | 'finance'
  | 'manufacturing'
  | 'education'
  | 'retail'
  | 'government'
  | 'consulting'
  | 'other';

export type OrgSize = 'micro' | 'small' | 'medium' | 'large' | 'enterprise';

export type DataFiduciaryRole = 'data_fiduciary' | 'data_processor' | 'both' | 'other';

export interface IOrganization extends Document {
  _id: Types.ObjectId;
  name: string;
  logo?: string;
  industry: Industry;
  industryOther?: string;
  size: OrgSize;
  employeeCount?: number;
  locations: string[];
  operatingJurisdictions: string[];
  personalDataTypes: string[];
  processesChildrenData: boolean;
  hasSensitiveDataProcessing: boolean;
  usesAISystems: boolean;
  usesVendors: boolean;
  dataFiduciaryRole: DataFiduciaryRole;
  assessmentScope?: string;
  businessUnits: string[];
  isOnboardingComplete: boolean;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const OrganizationSchema = new Schema<IOrganization>(
  {
    name: { type: String, required: true, trim: true },
    logo: { type: String },
    industry: {
      type: String,
      enum: ['it', 'healthcare', 'banking', 'finance', 'manufacturing', 'education', 'retail', 'government', 'consulting', 'other'],
      required: true,
    },
    industryOther: { type: String },
    size: {
      type: String,
      enum: ['micro', 'small', 'medium', 'large', 'enterprise'],
      required: true,
    },
    employeeCount: { type: Number },
    locations: [{ type: String }],
    operatingJurisdictions: [{ type: String }],
    personalDataTypes: [{ type: String }],
    processesChildrenData: { type: Boolean, default: false },
    hasSensitiveDataProcessing: { type: Boolean, default: false },
    usesAISystems: { type: Boolean, default: false },
    usesVendors: { type: Boolean, default: false },
    dataFiduciaryRole: {
      type: String,
      enum: ['data_fiduciary', 'data_processor', 'both', 'other'],
      default: 'data_fiduciary',
    },
    assessmentScope: { type: String },
    businessUnits: [{ type: String }],
    isOnboardingComplete: { type: Boolean, default: false },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, transform: (_doc, ret: any) => { delete ret.__v; return ret; } },
  }
);

OrganizationSchema.index({ name: 1 });

export const Organization = mongoose.model<IOrganization>('Organization', OrganizationSchema);
