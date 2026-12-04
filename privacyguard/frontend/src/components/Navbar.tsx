import React from 'react';
import {
  ShieldCheck,
  Search,
  Bell,
  Sparkles,
  Database,
  Building2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { OrganizationProfile } from '../types';

interface NavbarProps {
  organization: OrganizationProfile;
  isBackendConnected: boolean;
  onNavigate: (view: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  organization,
  isBackendConnected,
  onNavigate,
  searchQuery,
  onSearchChange,
}) => {
  return (
    <header style={{
      height: '70px',
      background: 'rgba(15, 23, 42, 0.85)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border-subtle)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 32px',
      position: 'sticky',
      top: 0,
      zIndex: 40,
    }}>
      {/* Left Search & Scope */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flex: 1, maxWidth: '520px' }}>
        <div style={{ position: 'relative', width: '100%' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="input-search"
            style={{ width: '100%', paddingLeft: '38px', height: '38px' }}
            placeholder="Search DPDP controls, AI models, risks, sections..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>

      {/* Right Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {/* Database Status Pill */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 12px',
          borderRadius: '20px',
          background: isBackendConnected ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
          border: `1px solid ${isBackendConnected ? 'rgba(16, 185, 129, 0.3)' : 'rgba(245, 158, 11, 0.3)'}`,
          fontSize: '0.8rem',
          fontWeight: 600,
        }}>
          <Database size={14} color={isBackendConnected ? 'var(--success)' : 'var(--warning)'} />
          <span style={{ color: isBackendConnected ? 'var(--success)' : 'var(--warning)' }}>
            {isBackendConnected ? 'MongoDB (privacyguard_dpdp)' : 'Standalone Mode'}
          </span>
        </div>

        {/* Quick AI Trigger */}
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => onNavigate('ai_assistant')}
          style={{ gap: '6px' }}
        >
          <Sparkles size={14} color="var(--primary)" />
          <span>Ask AI</span>
        </button>

        {/* Organization Badge */}
        <div
          onClick={() => onNavigate('settings')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '6px 12px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            cursor: 'pointer',
          }}
        >
          <div style={{
            width: '28px',
            height: '28px',
            borderRadius: '6px',
            background: 'linear-gradient(135deg, var(--primary), var(--accent-cyan))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 700,
            fontSize: '0.8rem',
          }}>
            {organization.name.charAt(0)}
          </div>
          <div>
            <div style={{ fontSize: '0.825rem', fontWeight: 600, maxWidth: '160px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {organization.name}
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              {organization.industry}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
