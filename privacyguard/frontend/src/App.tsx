import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './views/DashboardView';
import { DPDPChecklistView } from './views/DPDPChecklistView';
import { AIChecklistView } from './views/AIChecklistView';
import { AssessmentWorkspaceView } from './views/AssessmentWorkspaceView';
import { RiskRegisterView } from './views/RiskRegisterView';
import { RemediationTasksView } from './views/RemediationTasksView';
import { EvidenceVaultView } from './views/EvidenceVaultView';
import { LegalLibraryView } from './views/LegalLibraryView';
import { AIAssistantView } from './views/AIAssistantView';
import { ReportsView } from './views/ReportsView';
import { OrgSettingsView } from './views/OrgSettingsView';
import { ComplianceScannerModal } from './components/ComplianceScannerModal';
import { CybersecurityScannerView } from './views/CybersecurityScannerView';
import { PrivateNetworkDefenseView } from './views/PrivateNetworkDefenseView';
import { DPDPAuditorWorkspaceView } from './views/DPDPAuditorWorkspaceView';
import { api } from './services/api';
import {
  OrganizationProfile,
  AssessmentItem,
  ChecklistControlItem,
  RiskFindingItem,
  RemediationTaskItem,
  EvidenceItem,
  LegalReferenceItem,
  ControlStatus,
  TaskStatus,
} from './types';
import './index.css';

export function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [isBackendConnected, setIsBackendConnected] = useState(false);

  // Scanner Modal state
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannerType, setScannerType] = useState<'dpdp' | 'ai_governance' | 'both'>('dpdp');

  // App data state
  const [organization, setOrganization] = useState<OrganizationProfile | null>(null);
  const [assessments, setAssessments] = useState<AssessmentItem[]>([]);
  const [dpdpControls, setDpdpControls] = useState<ChecklistControlItem[]>([]);
  const [aiControls, setAiControls] = useState<ChecklistControlItem[]>([]);
  const [risks, setRisks] = useState<RiskFindingItem[]>([]);
  const [tasks, setTasks] = useState<RemediationTaskItem[]>([]);
  const [evidence, setEvidence] = useState<EvidenceItem[]>([]);
  const [legalRefs, setLegalRefs] = useState<LegalReferenceItem[]>([]);

  useEffect(() => {
    async function loadData() {
      const connected = await api.checkBackend();
      setIsBackendConnected(connected);

      const [org, asms, dpdp, ai, rsk, tsk, ev, leg] = await Promise.all([
        api.getOrganization(),
        api.getAssessments(),
        api.getControls('dpdp'),
        api.getControls('ai_governance'),
        api.getRisks(),
        api.getTasks(),
        api.getEvidence(),
        api.getLegalReferences(),
      ]);

      setOrganization(org);
      setAssessments(asms);
      setDpdpControls(dpdp);
      setAiControls(ai);
      setRisks(rsk);
      setTasks(tsk);
      setEvidence(ev);
      setLegalRefs(leg);
    }

    loadData();
  }, []);

  const handleUpdateControlStatus = async (
    type: 'dpdp' | 'ai_governance',
    controlId: string,
    status: ControlStatus,
    comments?: string
  ) => {
    await api.updateControlStatus(type, controlId, status, comments);
    const updated = await api.getControls(type);
    if (type === 'dpdp') setDpdpControls([...updated]);
    else setAiControls([...updated]);

    const updatedAsms = await api.getAssessments();
    setAssessments([...updatedAsms]);
  };

  const handleAddRisk = async (newRisk: Omit<RiskFindingItem, 'id'>) => {
    await api.addRisk(newRisk);
    const updated = await api.getRisks();
    setRisks([...updated]);
  };

  const handleUpdateTaskStatus = async (taskId: string, status: TaskStatus) => {
    await api.updateTaskStatus(taskId, status);
    const updated = await api.getTasks();
    setTasks([...updated]);
  };

  const handleAddEvidence = async (newEv: Omit<EvidenceItem, 'id' | 'uploadDate'>) => {
    await api.addEvidence(newEv);
    const updated = await api.getEvidence();
    setEvidence([...updated]);
  };

  const handleUpdateOrg = async (data: Partial<OrganizationProfile>) => {
    const updated = await api.updateOrganization(data);
    setOrganization({ ...updated });
  };

  if (!organization) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-primary)',
        color: '#fff',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '8px' }}>
            Initializing PrivacyGuard Platform...
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Loading statutory controls and MongoDB database state
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <Sidebar
        currentView={currentView}
        onNavigate={setCurrentView}
        dpdpCount={dpdpControls.length}
        aiCount={aiControls.length}
        openTasksCount={tasks.filter((t) => t.status !== 'done').length}
      />

      <div className="main-content">
        <Navbar
          organization={organization}
          isBackendConnected={isBackendConnected}
          onNavigate={setCurrentView}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <main className="page-body">
          {currentView === 'dashboard' && (
            <DashboardView
              assessments={assessments}
              dpdpControls={dpdpControls}
              aiControls={aiControls}
              risks={risks}
              tasks={tasks}
              onNavigate={setCurrentView}
              onOpenScanner={(type) => {
                setScannerType(type);
                setIsScannerOpen(true);
              }}
            />
          )}

          {currentView === 'dpdp_checklist' && (
            <DPDPChecklistView
              controls={dpdpControls}
              onUpdateStatus={(id, st, com) => handleUpdateControlStatus('dpdp', id, st, com)}
              onOpenScanner={(type) => {
                setScannerType(type);
                setIsScannerOpen(true);
              }}
            />
          )}

          {currentView === 'ai_checklist' && (
            <AIChecklistView
              controls={aiControls}
              onUpdateStatus={(id, st, com) => handleUpdateControlStatus('ai_governance', id, st, com)}
              onOpenScanner={(type) => {
                setScannerType(type);
                setIsScannerOpen(true);
              }}
            />
          )}

          {currentView === 'assessments' && (
            <AssessmentWorkspaceView
              assessments={assessments}
              onNavigate={setCurrentView}
            />
          )}

          {currentView === 'risks' && (
            <RiskRegisterView
              risks={risks}
              onAddRisk={handleAddRisk}
            />
          )}

          {currentView === 'tasks' && (
            <RemediationTasksView
              tasks={tasks}
              onUpdateStatus={handleUpdateTaskStatus}
            />
          )}

          {currentView === 'evidence' && (
            <EvidenceVaultView
              evidence={evidence}
              onAddEvidence={handleAddEvidence}
            />
          )}

          {currentView === 'legal_library' && (
            <LegalLibraryView
              legalRefs={legalRefs}
            />
          )}

          {currentView === 'ai_assistant' && (
            <AIAssistantView
              onAskAI={(msg) => api.askAIAssistant(msg)}
            />
          )}

          {currentView === 'reports' && (
            <ReportsView
              organization={organization}
              assessments={assessments}
              dpdpControls={dpdpControls}
              aiControls={aiControls}
              risks={risks}
            />
          )}

          {currentView === 'settings' && (
            <OrgSettingsView
              organization={organization}
              onUpdateOrg={handleUpdateOrg}
            />
          )}

          {currentView === 'cybersecurity_scanner' && (
            <CybersecurityScannerView
              dpdpControls={dpdpControls}
              aiControls={aiControls}
              organizationName={organization?.name || 'Organization'}
            />
          )}

          {currentView === 'dpdp_auditor' && (
            <DPDPAuditorWorkspaceView
              organizationName={organization?.name || 'Acme Technologies & FinTech Pvt Ltd'}
              onNavigate={setCurrentView}
            />
          )}

          {currentView === 'network_defense' && (
            <PrivateNetworkDefenseView />
          )}
        </main>
      </div>

      <ComplianceScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        initialType={scannerType}
        dpdpControls={dpdpControls}
        aiControls={aiControls}
        onUpdateStatus={handleUpdateControlStatus}
        onNavigate={setCurrentView}
      />
    </div>
  );
}

export default App;
