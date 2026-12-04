import mongoose, { Document, Schema, Types } from 'mongoose';

export type UserRole =
  | 'super_admin'
  | 'org_admin'
  | 'compliance_manager'
  | 'department_owner'
  | 'auditor'
  | 'executive_viewer';

export interface IUser extends Document {
  _id: Types.ObjectId;
  orgId: Types.ObjectId | null;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  department?: string;
  isActive: boolean;
  lastLogin?: Date;
  loginAttempts: number;
  lockUntil?: Date;
  mfaEnabled: boolean;
  passwordChangedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  fullName: string;
}

const UserSchema = new Schema<IUser>(
  {
    orgId: { type: Schema.Types.ObjectId, ref: 'Organization', default: null, index: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    role: {
      type: String,
      enum: ['super_admin', 'org_admin', 'compliance_manager', 'department_owner', 'auditor', 'executive_viewer'],
      required: true,
      index: true,
    },
    department: { type: String, trim: true },
    isActive: { type: Boolean, default: true, index: true },
    lastLogin: { type: Date },
    loginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date },
    mfaEnabled: { type: Boolean, default: false },
    passwordChangedAt: { type: Date },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: any) => {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

UserSchema.virtual('fullName').get(function (this: IUser) {
  return `${this.firstName} ${this.lastName}`;
});

// Compound index for org-scoped queries
UserSchema.index({ orgId: 1, role: 1 });
UserSchema.index({ orgId: 1, email: 1 });

export const User = mongoose.model<IUser>('User', UserSchema);
