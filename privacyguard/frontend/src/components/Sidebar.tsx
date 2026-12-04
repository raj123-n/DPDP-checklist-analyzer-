import React from 'react';
import {
  LayoutDashboard,
  ShieldCheck,
  Cpu,
  ClipboardList,
  AlertTriangle,
  CheckSquare,
  FolderLock,
  BookOpen,
  Bot,
  FileBarChart,
  Settings,
  Scale,
  ShieldAlert,
  Network,
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  dpdpCount: number;
  aiCount: number;
  openTasksCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  dpdpCount,
  aiCount,
  openTasksCount,
}) => {
  const menuItems = [
    { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
    { id: 'dpdp_auditor', label: '🏛️ DPDP Statutory Audit', icon: Scale, highlight: true, badge: 'LEAD AUDITOR' },
    { id: 'dpdp_checklist', label: 'DPDP Act Checklist', icon: ShieldCheck, badge: `${dpdpCount}` },
    { id: 'ai_checklist', label: 'AI Governance Checklist', icon: Cpu, badge: `${aiCount}` },
    { id: 'assessments', label: 'Assessments Workspace', icon: ClipboardList },
    { id: 'network_defense', label: '🛡️ Private Network Defense', icon: Network, highlight: true, badge: 'LIVE SOC' },
    { id: 'cybersecurity_scanner', label: '🔒 Cybersecurity Scanner', icon: ShieldAlert, highlight: true },
    { id: 'risks', label: 'Risk Register & Heatmap', icon: AlertTriangle },
    { id: 'tasks', label: 'Remediation Tasks', icon: CheckSquare, badge: openTasksCount > 0 ? `${openTasksCount}` : undefined },
    { id: 'evidence', label: 'Evidence Vault', icon: FolderLock },
    { id: 'legal_library', label: 'Legal References Library', icon: BookOpen },
    { id: 'ai_assistant', label: 'AI Governance Assistant', icon: Bot, highlight: true },
    { id: 'reports', label: 'Reports & Export', icon: FileBarChart },
    { id: 'settings', label: 'Organization & Profile', icon: Settings },
  ];

  return (
    <aside style={{
      width: '270px',
      height: '100vh',
      background: 'var(--bg-secondary)',
      borderRight: '1px solid var(--border-subtle)',
      display: 'flex',
      flexDirection: 'column',
      position: 'fixed',
      left: 0,
      top: 0,
      zIndex: 50,
    }}>
      {/* Brand Title */}
      <div style={{
        padding: '22px 24px',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
      }}>
        <div style={{
          width: '36px',
          height: '36px',
          borderRadius: '10px',
          background: 'linear-gradient(135deg, var(--primary) 0%, #3b82f6 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(99, 102, 241, 0.4)',
        }}>
          <Scale size={20} color="#fff" />
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: '1.05rem', letterSpacing: '-0.02em', color: '#fff' }}>
            PrivacyGuard
          </div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            DPDP & AI Governance Platform
          </div>
        </div>
      </div>

      {/* Nav Menu Items */}
      <nav style={{ padding: '16px 12px', flex: 1, overflowY: 'auto' }}>
        <div style={{ fontSize: '0.675rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '0 12px 8px' }}>
          Platform Navigation
        </div>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 14px',
                marginBottom: '4px',
                borderRadius: 'var(--radius-md)',
                background: isActive
                  ? 'linear-gradient(90deg, rgba(99, 102, 241, 0.2) 0%, rgba(99, 102, 241, 0.05) 100%)'
                  : 'transparent',
                color: isActive ? '#fff' : 'var(--text-secondary)',
                border: isActive ? '1px solid var(--border-active)' : '1px solid transparent',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                textAlign: 'left',
                fontWeight: isActive ? 600 : 500,
                fontSize: '0.875rem',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = 'var(--bg-surface)';
                  e.currentTarget.style.color = '#fff';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                }
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Icon size={18} color={isActive ? 'var(--primary)' : item.highlight ? 'var(--accent-cyan)' : 'var(--text-muted)'} />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span style={{
                  fontSize: '0.725rem',
                  fontWeight: 700,
                  padding: '2px 7px',
                  borderRadius: '10px',
                  background: isActive ? 'var(--primary)' : 'var(--bg-surface)',
                  color: isActive ? '#fff' : 'var(--text-muted)',
                }}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div style={{
        padding: '16px 20px',
        borderTop: '1px solid var(--border-subtle)',
        background: 'rgba(15, 23, 42, 0.6)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>DPDP Act, 2023</span>
          <span className="badge badge-yes" style={{ fontSize: '0.65rem', padding: '2px 6px' }}>Active</span>
        </div>
        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
          MeitY / Data Protection Board of India
        </div>
      </div>
    </aside>
  );
};
