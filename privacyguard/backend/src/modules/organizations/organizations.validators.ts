import { z } from 'zod';

const industryEnum = z.enum(['it', 'healthcare', 'banking', 'finance', 'manufacturing', 'education', 'retail', 'government', 'consulting', 'other']);
const sizeEnum = z.enum(['micro', 'small', 'medium', 'large', 'enterprise']);
const roleEnum = z.enum(['data_fiduciary', 'data_processor', 'both', 'other']);

export const createOrganizationSchema = z.object({
  name: z.string().min(1).max(200).trim(),
  industry: industryEnum,
  industryOther: z.string().max(100).optional(),
  size: sizeEnum,
  employeeCount: z.number().int().min(1).optional(),
  locations: z.array(z.string().max(100)).default([]),
  operatingJurisdictions: z.array(z.string().max(100)).default([]),
  personalDataTypes: z.array(z.string().max(100)).default([]),
  processesChildrenData: z.boolean().default(false),
  hasSensitiveDataProcessing: z.boolean().default(false),
  usesAISystems: z.boolean().default(false),
  usesVendors: z.boolean().default(false),
  dataFiduciaryRole: roleEnum.default('data_fiduciary'),
  assessmentScope: z.string().max(500).optional(),
  businessUnits: z.array(z.string().max(100)).default([]),
});

export const updateOrganizationSchema = createOrganizationSchema.partial();

export type CreateOrganizationInput = z.infer<typeof createOrganizationSchema>;
export type UpdateOrganizationInput = z.infer<typeof updateOrganizationSchema>;
