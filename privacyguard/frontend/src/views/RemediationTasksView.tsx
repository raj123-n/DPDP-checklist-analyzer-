import React, { useState } from 'react';
import {
  CheckSquare,
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle,
  User,
  ArrowRight,
  MoreVertical,
} from 'lucide-react';
import { RemediationTaskItem, TaskStatus } from '../types';

interface RemediationTasksViewProps {
  tasks: RemediationTaskItem[];
  onUpdateStatus: (taskId: string, status: TaskStatus) => void;
}

export const RemediationTasksView: React.FC<RemediationTasksViewProps> = ({
  tasks,
  onUpdateStatus,
}) => {
  const columns: { id: TaskStatus; label: string; color: string }[] = [
    { id: 'todo', label: 'To Do', color: 'var(--text-muted)' },
    { id: 'in_progress', label: 'In Progress', color: 'var(--warning)' },
    { id: 'review', label: 'Under Review', color: 'var(--accent-cyan)' },
    { id: 'done', label: 'Completed', color: 'var(--success)' },
  ];

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 className="page-title">Remediation Task Tracker</h1>
          <p className="page-subtitle">
            Assign accountability, track engineering work, and verify corrective milestones across departments.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <span className="badge badge-yes">{tasks.filter((t) => t.status === 'done').length} Completed</span>
          <span className="badge badge-in_progress">{tasks.filter((t) => t.status !== 'done').length} Pending</span>
        </div>
      </div>

      {/* Kanban Board Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '16px',
        alignItems: 'start',
      }}>
        {columns.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.id);
          return (
            <div
              key={col.id}
              style={{
                background: 'rgba(15, 23, 42, 0.4)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-lg)',
                padding: '16px',
                minHeight: '600px',
              }}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px',
                paddingBottom: '10px',
                borderBottom: `2px solid ${col.color}`,
              }}>
                <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{col.label}</span>
                <span style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: '12px',
                  background: 'var(--bg-surface)',
                  color: 'var(--text-secondary)',
                }}>
                  {colTasks.length}
                </span>
              </div>

              {/* Column Tasks */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {colTasks.map((task) => (
                  <div
                    key={task.id}
                    className="glass-card"
                    style={{
                      padding: '14px',
                      background: 'var(--bg-surface)',
                      borderRadius: 'var(--radius-md)',
                      boxShadow: 'var(--shadow-sm)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <span className={`badge ${task.priority === 'critical' ? 'badge-no' : task.priority === 'high' ? 'badge-in_progress' : 'badge-yes'}`}>
                        {task.priority}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Control {task.controlId}
                      </span>
                    </div>

                    <h4 style={{ fontSize: '0.9rem', marginBottom: '8px', lineHeight: 1.35 }}>
                      {task.title}
                    </h4>

                    <p style={{ fontSize: '0.775rem', color: 'var(--text-secondary)', marginBottom: '12px', lineHeight: 1.3 }}>
                      {task.description}
                    </p>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', paddingTop: '8px', borderTop: '1px solid var(--border-subtle)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <User size={12} />
                        <span>{task.assignedTo}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={12} />
                        <span>{task.dueDate}</span>
                      </div>
                    </div>

                    {/* Quick Move Button */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                      {col.id !== 'done' && (
                        <button
                          className="btn btn-outline btn-sm"
                          style={{ fontSize: '0.7rem', padding: '3px 8px' }}
                          onClick={() => {
                            const nextStatus: TaskStatus =
                              col.id === 'todo' ? 'in_progress' :
                              col.id === 'in_progress' ? 'review' : 'done';
                            onUpdateStatus(task.id, nextStatus);
                          }}
                        >
                          Advance <ArrowRight size={10} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
