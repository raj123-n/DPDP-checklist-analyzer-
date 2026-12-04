import React, { useState } from 'react';
import {
  Building2,
  Save,
  ShieldCheck,
  CheckCircle2,
  Database,
  MapPin,
  Users,
} from 'lucide-react';
import { OrganizationProfile } from '../types';

interface OrgSettingsViewProps {
  organization: OrganizationProfile;
  onUpdateOrg: (data: Partial<OrganizationProfile>) => Promise<void>;
}

export const OrgSettingsView: React.FC<OrgSettingsViewProps> = ({
  organization,
  onUpdateOrg,
}) => {
  const [formData, setFormData] = useState<OrganizationProfile>({ ...organization });
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdateOrg(formData);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="fade-in" style={{ maxWidth: '850px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 className="page-title">Organization Profile & DPDP Scope</h1>
          <p className="page-subtitle">
            Configure entity details, data fiduciary classification, and personal data categories processed.
          </p>
        </div>
        {savedSuccess && (
          <span className="badge badge-yes" style={{ padding: '8px 14px' }}>
            <CheckCircle2 size={14} /> Profile Saved Successfully
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="glass-card" style={{ padding: '28px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Organization Legal Name</label>
            <input
              type="text"
              className="text-input"
              style={{ width: '100%' }}
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="grid-2">
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Industry Sector</label>
              <input
                type="text"
                className="text-input"
                style={{ width: '100%' }}
                value={formData.industry}
                onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
              />
            </div>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Organization Size</label>
              <input
                type="text"
                className="text-input"
                style={{ width: '100%' }}
                value={formData.size}
                onChange={(e) => setFormData({ ...formData, size: e.target.value })}
              />
            </div>
          </div>

          <div className="grid-2">
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Data Fiduciary Role</label>
              <select
                className="select-input"
                style={{ width: '100%' }}
                value={formData.dataFiduciaryRole}
                onChange={(e) => setFormData({ ...formData, dataFiduciaryRole: e.target.value })}
              >
                <option value="Data Fiduciary">Data Fiduciary (Primary collector)</option>
                <option value="Data Processor">Data Processor (B2B SaaS / Contractor)</option>
                <option value="Both (Data Fiduciary & Data Processor)">Both (Data Fiduciary & Data Processor)</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Total Employee Count</label>
              <input
                type="number"
                className="text-input"
                style={{ width: '100%' }}
                value={formData.employeeCount}
                onChange={(e) => setFormData({ ...formData, employeeCount: Number(e.target.value) })}
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Assessment & Compliance Scope</label>
            <textarea
              className="text-input"
              rows={3}
              style={{ width: '100%', resize: 'vertical' }}
              value={formData.assessmentScope}
              onChange={(e) => setFormData({ ...formData, assessmentScope: e.target.value })}
            />
          </div>

          {/* Toggle Switches */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px', background: 'rgba(15, 23, 42, 0.4)', borderRadius: 'var(--radius-md)' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={formData.usesAISystems}
                onChange={(e) => setFormData({ ...formData, usesAISystems: e.target.checked })}
              />
              <span style={{ fontSize: '0.875rem' }}>Organization deploys Machine Learning models or Generative AI agents</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={formData.processesChildrenData}
                onChange={(e) => setFormData({ ...formData, processesChildrenData: e.target.checked })}
              />
              <span style={{ fontSize: '0.875rem' }}>Organization processes personal data of individuals under 18 years of age (Section 9)</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={formData.usesVendors}
                onChange={(e) => setFormData({ ...formData, usesVendors: e.target.checked })}
              />
              <span style={{ fontSize: '0.875rem' }}>Organization shares personal data with external Data Processors or cloud vendors</span>
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
            <button type="submit" className="btn btn-primary" style={{ padding: '10px 24px' }}>
              <Save size={16} /> Save Changes
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
