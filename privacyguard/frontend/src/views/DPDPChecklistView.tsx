import React, { useState } from 'react';
import {
  ShieldCheck,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  XCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  BookOpen,
  AlertTriangle,
  FileCheck,
  ExternalLink,
  Zap,
} from 'lucide-react';
import { ChecklistControlItem, ControlStatus } from '../types';

interface DPDPChecklistViewProps {
  controls: ChecklistControlItem[];
  onUpdateStatus: (controlId: string, status: ControlStatus, comments?: string) => void;
  onOpenScanner?: (type: 'dpdp' | 'ai_governance' | 'both') => void;
}

export const DPDPChecklistView: React.FC<DPDPChecklistViewProps> = ({
  controls,
  onUpdateStatus,
  onOpenScanner,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<number | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ControlStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Group by categories
  const categories = Array.from(new Set(controls.map((c) => c.categoryNumber))).map((num) => {
    const ctrl = controls.find((c) => c.categoryNumber === num);
    return {
      number: num,
      name: ctrl?.categoryName || `Category ${num}`,
      count: controls.filter((c) => c.categoryNumber === num).length,
    };
  });

  const filteredControls = controls.filter((c) => {
    if (selectedCategory !== 'all' && c.categoryNumber !== selectedCategory) return false;
    if (statusFilter !== 'all' && c.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        c.title.toLowerCase().includes(q) ||
        c.controlId.toLowerCase().includes(q) ||
        c.explanation.toLowerCase().includes(q) ||
        c.legalBasis.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const getStatusBadge = (status: ControlStatus) => {
    switch (status) {
      case 'yes':
        return <span className="badge badge-yes"><CheckCircle2 size={12} /> Yes (Implemented)</span>;
      case 'in_progress':
        return <span className="badge badge-in_progress"><Clock size={12} /> In Progress</span>;
      case 'no':
        return <span className="badge badge-no"><XCircle size={12} /> No (Missing)</span>;
      case 'na':
        return <span className="badge badge-na"><HelpCircle size={12} /> N/A</span>;
      default:
        return null;
    }
  };

  return (
    <div className="fade-in">
      {/* Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 className="page-title">DPDP Act, 2023 Compliance Checklist</h1>
          <p className="page-subtitle">
            Comprehensive statutory readiness controls covering India's Digital Personal Data Protection Act, 2023.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button
            className="btn btn-primary"
            onClick={() => onOpenScanner?.('dpdp')}
            style={{
              background: 'linear-gradient(135deg, var(--primary) 0%, #4338ca 100%)',
              boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)',
              fontWeight: 700,
            }}
          >
            <Zap size={15} /> ⚡ Scan & Check Readiness (/28)
          </button>
          <span className="badge badge-primary">{filteredControls.length} Controls Displayed</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-card" style={{ padding: '16px 20px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="input-search"
              style={{ width: '100%', paddingLeft: '38px' }}
              placeholder="Filter by control title, statutory section, or keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Category Dropdown */}
          <select
            className="select-input"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value === 'all' ? 'all' : Number(e.target.value))}
          >
            <option value="all">All Categories ({controls.length})</option>
            {categories.map((cat) => (
              <option key={cat.number} value={cat.number}>
                Category {cat.number}: {cat.name} ({cat.count})
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            className="select-input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
          >
            <option value="all">All Statuses</option>
            <option value="yes">Implemented (Yes)</option>
            <option value="in_progress">In Progress</option>
            <option value="no">Not Implemented (No)</option>
            <option value="na">Not Applicable (N/A)</option>
          </select>
        </div>
      </div>

      {/* Control Cards List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {filteredControls.map((control) => {
          const isExpanded = expandedId === control.id;
          return (
            <div
              key={control.id}
              className="glass-card"
              style={{
                padding: '20px',
                borderLeft: control.status === 'yes'
                  ? '4px solid var(--success)'
                  : control.status === 'in_progress'
                  ? '4px solid var(--warning)'
                  : control.status === 'no'
                  ? '4px solid var(--danger)'
                  : '4px solid var(--text-muted)',
              }}
            >
              {/* Card Header */}
              <div
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', cursor: 'pointer' }}
                onClick={() => setExpandedId(isExpanded ? null : control.id)}
              >
                <div style={{ flex: 1, paddingRight: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)', fontFamily: 'JetBrains Mono' }}>
                      CONTROL {control.controlId}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Category {control.categoryNumber}: {control.categoryName}
                    </span>
                    <span className={`badge ${control.difficulty === 'high' ? 'badge-no' : control.difficulty === 'medium' ? 'badge-in_progress' : 'badge-yes'}`}>
                      {control.difficulty} difficulty
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.05rem', marginBottom: '4px' }}>
                    {control.title}
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                    {control.explanation}
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                  {getStatusBadge(control.status)}
                  <button
                    className="btn btn-outline btn-sm"
                    style={{ padding: '4px 8px' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setExpandedId(isExpanded ? null : control.id);
                    }}
                  >
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                </div>
              </div>

              {/* Status Action Buttons */}
              <div style={{
                marginTop: '14px',
                paddingTop: '12px',
                borderTop: '1px solid var(--border-subtle)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '10px',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginRight: '6px' }}>Update Status:</span>
                  <button
                    className={`btn btn-sm ${control.status === 'yes' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => onUpdateStatus(control.controlId, 'yes')}
                  >
                    <CheckCircle2 size={12} /> Yes
                  </button>
                  <button
                    className={`btn btn-sm ${control.status === 'in_progress' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => onUpdateStatus(control.controlId, 'in_progress')}
                  >
                    <Clock size={12} /> In Progress
                  </button>
                  <button
                    className={`btn btn-sm ${control.status === 'no' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => onUpdateStatus(control.controlId, 'no')}
                  >
                    <XCircle size={12} /> No
                  </button>
                  <button
                    className={`btn btn-sm ${control.status === 'na' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => onUpdateStatus(control.controlId, 'na')}
                  >
                    N/A
                  </button>
                </div>

                <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>
                  Responsible: <strong style={{ color: 'var(--text-secondary)' }}>{control.suggestedDepartment}</strong>
                </div>
              </div>

              {/* Expandable Details Pane */}
              {isExpanded && (
                <div style={{
                  marginTop: '18px',
                  paddingTop: '18px',
                  borderTop: '1px dashed var(--border-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                  background: 'rgba(15, 23, 42, 0.4)',
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                }}>
                  {/* Legal Basis */}
                  <div>
                    <h4 style={{ fontSize: '0.85rem', color: 'var(--accent-cyan)', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <BookOpen size={14} /> Legal Basis & Statutory Mandate
                    </h4>
                    <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
                      {control.legalBasis}
                    </p>
                  </div>

                  {/* Why It Matters */}
                  <div>
                    <h4 style={{ fontSize: '0.85rem', color: 'var(--warning)', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <AlertTriangle size={14} /> Why It Matters & Penalty Exposure
                    </h4>
                    <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
                      {control.whyItMatters}
                    </p>
                  </div>

                  {/* Real World Example */}
                  <div>
                    <h4 style={{ fontSize: '0.85rem', color: 'var(--primary)', marginBottom: '4px' }}>
                      Real-World Implementation Example
                    </h4>
                    <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
                      {control.realWorldExample}
                    </p>
                  </div>

                  {/* Implementation Steps */}
                  <div>
                    <h4 style={{ fontSize: '0.85rem', color: '#fff', marginBottom: '6px' }}>
                      Step-by-Step Implementation Guide
                    </h4>
                    <ul style={{ paddingLeft: '20px', fontSize: '0.825rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {control.implementationSteps.map((step, idx) => (
                        <li key={idx}>{step}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Evidence Expected */}
                  <div>
                    <h4 style={{ fontSize: '0.85rem', color: 'var(--success)', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <FileCheck size={14} /> Expected Audit Evidence
                    </h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {control.evidenceExpected.map((ev, idx) => (
                        <span key={idx} style={{
                          fontSize: '0.75rem',
                          background: 'rgba(16, 185, 129, 0.1)',
                          border: '1px solid rgba(16, 185, 129, 0.2)',
                          color: '#6ee7b7',
                          padding: '3px 8px',
                          borderRadius: '6px',
                        }}>
                          • {ev}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
