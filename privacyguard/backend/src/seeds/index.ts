import 'dotenv/config';
import mongoose from 'mongoose';
import argon2 from 'argon2';
import { connectDatabase, disconnectDatabase } from '../config/database';
import { config } from '../config';
import { ChecklistControl } from '../models/ChecklistControl';
import { Organization } from '../models/Organization';
import { User } from '../models/User';
import { Assessment } from '../models/Assessment';
import { AssessmentResponse } from '../models/AssessmentResponse';
import { LegalReference } from '../models/LegalReference';
import { dpdpControls } from './dpdp-controls';
import { aiControls } from './ai-controls';
import { logger } from '../utils/logger';

export async function runSeeds(): Promise<void> {
  try {
    logger.info('Starting PrivacyGuard Database Seed...');
    await connectDatabase();

    // ── 1. Seed DPDP Controls ────────────────────────────────────────────────
    logger.info(`Seeding ${dpdpControls.length} DPDP compliance controls...`);
    let dpdpCount = 0;
    for (const ctrl of dpdpControls) {
      if (!ctrl.controlId) continue;
      await ChecklistControl.findOneAndUpdate(
        { controlId: ctrl.controlId, type: 'dpdp' },
        {
          ...ctrl,
          type: 'dpdp',
          isCustom: false,
          orgId: null,
          isActive: true,
        },
        { upsert: true, new: true }
      );
      dpdpCount++;
    }
    logger.info(`Successfully seeded ${dpdpCount} DPDP controls.`);

    // ── 2. Seed AI Governance Controls ──────────────────────────────────────
    logger.info(`Seeding ${aiControls.length} AI governance controls...`);
    let aiCount = 0;
    for (const ctrl of aiControls) {
      if (!ctrl.controlId) continue;
      await ChecklistControl.findOneAndUpdate(
        { controlId: ctrl.controlId, type: 'ai_governance' },
        {
          ...ctrl,
          type: 'ai_governance',
          isCustom: false,
          orgId: null,
          isActive: true,
        },
        { upsert: true, new: true }
      );
      aiCount++;
    }
    logger.info(`Successfully seeded ${aiCount} AI governance controls.`);

    // ── 3. Seed Default Organization & Admin ─────────────────────────────────
    logger.info('Seeding default organization and super admin...');
    let superAdmin = await User.findOne({ email: config.superAdmin.email.toLowerCase() });
    const adminId = superAdmin ? superAdmin._id : new mongoose.Types.ObjectId();
    const superAdminPasswordHash = await argon2.hash(config.superAdmin.password);

    let defaultOrg = await Organization.findOne({ name: 'Acme Technologies & FinTech Pvt Ltd' });
    if (!defaultOrg) {
      defaultOrg = await Organization.create({
        name: 'Acme Technologies & FinTech Pvt Ltd',
        industry: 'finance',
        size: 'medium',
        employeeCount: 450,
        locations: ['Bengaluru, Karnataka', 'Mumbai, Maharashtra', 'Delhi NCR'],
        operatingJurisdictions: ['India', 'Southeast Asia'],
        personalDataTypes: [
          'Name',
          'Email address',
          'Phone number',
          'Financial / Bank details',
          'Aadhaar / Identity documents (KYC)',
          'Device & Location metadata',
        ],
        processesChildrenData: false,
        hasSensitiveDataProcessing: true,
        usesAISystems: true,
        usesVendors: true,
        dataFiduciaryRole: 'both',
        assessmentScope: 'All customer-facing digital lending platforms, mobile apps, and internal AI risk underwriting models.',
        businessUnits: ['Engineering', 'Data Science', 'Risk & Compliance', 'Customer Operations', 'Legal'],
        isOnboardingComplete: true,
        createdBy: adminId,
      });
      logger.info(`Created default organization: ${defaultOrg.name} (${defaultOrg._id})`);
    } else {
      logger.info(`Default organization already exists: ${defaultOrg.name}`);
    }

    // ── 4. Seed Super Admin User ────────────────────────────────────────────
    logger.info(`Ensuring Super Admin account exists: ${config.superAdmin.email}...`);
    superAdmin = await User.findOneAndUpdate(
      { email: config.superAdmin.email.toLowerCase() },
      {
        _id: adminId,
        email: config.superAdmin.email.toLowerCase(),
        passwordHash: superAdminPasswordHash,
        firstName: config.superAdmin.firstName,
        lastName: config.superAdmin.lastName,
        role: 'super_admin',
        orgId: defaultOrg._id,
        department: 'Platform Administration',
        isActive: true,
      },
      { upsert: true, new: true }
    );
    logger.info(`Super Admin ready: ${superAdmin!.email} (${superAdmin!.role})`);

    // ── 5. Seed Compliance Manager ──────────────────────────────────────────
    const compManagerEmail = 'compliance@privacyguard.io';
    const compManagerPasswordHash = await argon2.hash('Manager@123!ChangeMe');
    const compManager = await User.findOneAndUpdate(
      { email: compManagerEmail },
      {
        email: compManagerEmail,
        passwordHash: compManagerPasswordHash,
        firstName: 'Ananya',
        lastName: 'Sharma',
        role: 'compliance_manager',
        orgId: defaultOrg._id,
        department: 'Privacy & Regulatory Compliance',
        isActive: true,
      },
      { upsert: true, new: true }
    );
    logger.info(`Compliance Manager ready: ${compManager.email}`);

    // ── 6. Seed Baseline Legal References ───────────────────────────────────
    logger.info('Seeding baseline legal references...');
    const legalRefsData = [
      {
        title: 'Digital Personal Data Protection Act, 2023 (DPDP Act)',
        shortTitle: 'DPDP Act, 2023',
        documentType: 'act',
        jurisdiction: 'india',
        sourceUrl: 'https://www.meity.gov.in/writereaddata/files/Digital%20Personal%20Data%20Protection%20Act%202023.pdf',
        publicationDate: new Date('2023-08-11'),
        effectiveDate: new Date('2023-08-11'),
        status: 'enacted',
        provisions: [
          'Section 4: Grounds for processing personal data',
          'Section 5: Notice requirements',
          'Section 6: Consent requirements',
          'Section 8: General obligations of Data Fiduciary',
          'Section 9: Processing of personal data of children',
          'Section 10: Significant Data Fiduciary obligations',
          'Sections 11-14: Rights and duties of Data Principal',
        ],
        relatedControlIds: ['dpdp-1.1', 'dpdp-1.2', 'dpdp-2.1', 'dpdp-2.2', 'dpdp-3.1'],
        version: 1,
        isActive: true,
      },
      {
        title: 'CERT-In Cyber Security Directions (April 2022)',
        shortTitle: 'CERT-In Directions',
        documentType: 'notification',
        jurisdiction: 'india',
        sourceUrl: 'https://www.cert-in.org.in/PDF/CERT-In_Directions_70B_28.04.2022.pdf',
        publicationDate: new Date('2022-04-28'),
        effectiveDate: new Date('2022-06-28'),
        status: 'enacted',
        provisions: [
          'Direction 2(i): Mandatory 6-Hour Cyber Incident Reporting to CERT-In',
          'Direction 2(v): System and ICT Log Maintenance for rolling 180 days within India',
        ],
        relatedControlIds: ['dpdp-5.1', 'dpdp-5.2', 'ai-7.2'],
        version: 1,
        isActive: true,
      },
      {
        title: 'NITI Aayog National Strategy for Responsible AI',
        shortTitle: 'Responsible AI Framework',
        documentType: 'guidance',
        jurisdiction: 'india',
        sourceUrl: 'https://www.niti.gov.in/sites/default/files/2021-02/Responsible-AI-22022021.pdf',
        publicationDate: new Date('2021-02-22'),
        status: 'guidance',
        provisions: [
          'Principle of Safety and Reliability',
          'Principle of Equality and Non-Discrimination',
          'Principle of Inclusivity and Non-Exclusion',
          'Principle of Privacy and Security by Design',
          'Principle of Transparency and Explainability',
          'Principle of Accountability and Human Oversight',
        ],
        relatedControlIds: ['ai-1.1', 'ai-2.1', 'ai-3.1', 'ai-4.1', 'ai-6.1'],
        version: 1,
        isActive: true,
      },
    ];

    for (const lr of legalRefsData) {
      await LegalReference.findOneAndUpdate(
        { title: lr.title },
        lr,
        { upsert: true, new: true }
      );
    }
    logger.info(`Seeded ${legalRefsData.length} legal references.`);

    // ── 7. Seed Initial Active DPDP & AI Assessments ────────────────────────
    logger.info('Seeding demo assessments with active responses...');
    let dpdpAssessment = await Assessment.findOne({ orgId: defaultOrg._id, type: 'dpdp' });
    if (!dpdpAssessment) {
      dpdpAssessment = await Assessment.create({
        orgId: defaultOrg._id,
        name: 'DPDP Readiness Baseline Audit 2026',
        type: 'dpdp',
        scope: 'Core Digital Banking & Customer Identity Infrastructure',
        businessUnits: ['Engineering', 'Data Science', 'Compliance'],
        period: {
          startDate: new Date('2026-01-01'),
          endDate: new Date('2026-12-31'),
        },
        status: 'active',
        description: 'Comprehensive baseline readiness assessment for India DPDP Act 2023 compliance.',
        createdBy: superAdmin!._id,
        totalControls: 56,
        implementedCount: 28,
        inProgressCount: 16,
        notImplementedCount: 8,
        naCount: 4,
        needsReviewCount: 0,
        readinessScore: 68,
      });

      // Seed a few rich responses for DPDP controls
      const sampleControls = await ChecklistControl.find({ type: 'dpdp' }).limit(10);
      for (let i = 0; i < sampleControls.length; i++) {
        const ctrl = sampleControls[i];
        const status = i < 5 ? 'yes' : i < 8 ? 'in_progress' : 'no';
        await AssessmentResponse.create({
          assessmentId: dpdpAssessment._id,
          orgId: defaultOrg._id,
          controlId: ctrl.controlId,
          controlType: 'dpdp',
          status,
          comments: `Baseline assessment review completed by Compliance Team. Verified on ${new Date().toLocaleDateString()}.`,
          evidenceIds: [],
          ownerId: compManager._id,
          department: 'Legal / Compliance',
          targetDate: status === 'in_progress' ? new Date(Date.now() + 30 * 24 * 3600 * 1000) : undefined,
          approvalStatus: status === 'yes' ? 'approved' : 'pending',
          history: [
            {
              changedBy: compManager._id,
              changedAt: new Date(),
              newStatus: status,
              comment: 'Initial assessment record created',
              action: 'created',
            },
          ],
        });
      }
      logger.info(`Created active DPDP assessment: ${dpdpAssessment.name}`);
    }

    let aiAssessment = await Assessment.findOne({ orgId: defaultOrg._id, type: 'ai_governance' });
    if (!aiAssessment) {
      aiAssessment = await Assessment.create({
        orgId: defaultOrg._id,
        name: 'AI Governance & Responsible Model Readiness 2026',
        type: 'ai_governance',
        scope: 'Credit Scoring ML & Customer Service Generative AI Assistant',
        businessUnits: ['Data Science', 'Risk Management', 'Customer Support'],
        period: {
          startDate: new Date('2026-01-01'),
          endDate: new Date('2026-12-31'),
        },
        status: 'active',
        description: 'Evaluation of AI ethics, bias mitigation, model cards, and HITL safety safeguards.',
        createdBy: superAdmin!._id,
        totalControls: 24,
        implementedCount: 12,
        inProgressCount: 7,
        notImplementedCount: 3,
        naCount: 2,
        needsReviewCount: 0,
        readinessScore: 62,
      });

      const sampleAiControls = await ChecklistControl.find({ type: 'ai_governance' }).limit(8);
      for (let i = 0; i < sampleAiControls.length; i++) {
        const ctrl = sampleAiControls[i];
        const status = i < 4 ? 'yes' : i < 6 ? 'in_progress' : 'no';
        await AssessmentResponse.create({
          assessmentId: aiAssessment._id,
          orgId: defaultOrg._id,
          controlId: ctrl.controlId,
          controlType: 'ai_governance',
          status,
          comments: `AI Governance Review Committee evaluation: ${ctrl.title}`,
          evidenceIds: [],
          ownerId: compManager._id,
          department: 'Data Science',
          targetDate: status === 'in_progress' ? new Date(Date.now() + 45 * 24 * 3600 * 1000) : undefined,
          approvalStatus: status === 'yes' ? 'approved' : 'pending',
          history: [
            {
              changedBy: compManager._id,
              changedAt: new Date(),
              newStatus: status,
              comment: 'Initial AI audit evaluation',
              action: 'created',
            },
          ],
        });
      }
      logger.info(`Created active AI Governance assessment: ${aiAssessment.name}`);
    }

    logger.info('====================================================');
    logger.info('✓ PRIVACYGUARD SEED COMPLETED SUCCESSFULLY!');
    logger.info(`✓ Dedicated MongoDB Database: ${config.db.uri}`);
    logger.info(`✓ Total Controls: ${dpdpCount} DPDP + ${aiCount} AI Governance = ${dpdpCount + aiCount} Controls`);
    logger.info(`✓ Super Admin Login: ${config.superAdmin.email}`);
    logger.info(`✓ Super Admin Password: ${config.superAdmin.password}`);
    logger.info(`✓ Compliance Manager: ${compManagerEmail} (Password: Manager@123!ChangeMe)`);
    logger.info('====================================================');
  } catch (err) {
    logger.error('Error during database seed:', err);
    throw err;
  } finally {
    await disconnectDatabase();
  }
}

// Auto-run if executed directly via CLI/npm run seed
if (require.main === module || process.argv[1]?.includes('seeds')) {
  runSeeds()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
