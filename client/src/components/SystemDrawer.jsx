import React, { useEffect } from 'react';
import { X, Database, BrainCircuit, Layers, RefreshCw } from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';

export default function SystemDrawer({ isOpen, onClose }) {
  const { systemStatus, refreshSystemStatus, activeTheme, activeGeneration } = useGenOs();

  useEffect(() => {
    if (isOpen) refreshSystemStatus();
  }, [isOpen, refreshSystemStatus]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-sm">
      <div className="genos-surface flex h-full w-full max-w-md flex-col justify-between overflow-y-auto rounded-none border-l p-6 shadow-2xl">
        <div>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold">GenOS Architecture & Telemetry</h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Live MERN + MongoDB + AI Stack Diagnostics
              </p>
            </div>
            <button onClick={onClose} className="rounded-lg p-1.5" style={{ color: 'var(--text-muted)' }}>
              <X size={18} />
            </button>
          </div>

          <div className="space-y-4">
            {/* MongoDB Panel */}
            <div className="genos-elevated p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <Database size={16} style={{ color: 'var(--accent)' }} />
                  MongoDB Engine
                </span>
                <span
                  className="rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase"
                  style={{ backgroundColor: 'rgba(34,197,94,0.15)', color: '#22c55e' }}
                >
                  {systemStatus?.database?.mode || 'connecting'}
                </span>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                {systemStatus?.database?.note || 'Checking MongoDB instance...'}
              </p>
            </div>

            {/* AI Engine Panel */}
            <div className="genos-elevated p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <BrainCircuit size={16} style={{ color: 'var(--accent)' }} />
                  AI Synthesis Pipeline
                </span>
                <span
                  className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  {systemStatus?.ai?.live ? 'Live LLM' : 'Smart Era Engine'}
                </span>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                {systemStatus?.ai?.label}
              </p>
              {!systemStatus?.ai?.live && (
                <p className="mt-2 rounded-lg border p-2 text-[11px]" style={{ borderColor: 'var(--border-color)', color: 'var(--text-muted)' }}>
                  Tip: Add <code>GEMINI_API_KEY</code> or <code>OPENAI_API_KEY</code> in <code>.env</code> to switch seamlessly from local RAG synthesis to live LLM generation.
                </p>
              )}
            </div>

            {/* Live Collection Counts */}
            <div className="genos-elevated p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <Layers size={16} style={{ color: 'var(--accent)' }} />
                  Live MongoDB Collections
                </span>
                <button
                  onClick={refreshSystemStatus}
                  className="flex items-center gap-1 text-xs hover:underline"
                  style={{ color: 'var(--accent)' }}
                >
                  <RefreshCw size={12} /> Refresh
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {Object.entries(systemStatus?.collections || {}).map(([key, count]) => (
                  <div
                    key={key}
                    className="flex items-center justify-between rounded-lg border px-3 py-2"
                    style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-surface)' }}
                  >
                    <span className="capitalize" style={{ color: 'var(--text-muted)' }}>
                      {key}
                    </span>
                    <span className="font-mono font-bold">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Active CSS Theme Telemetry */}
            <div className="genos-elevated p-4">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Active ChronoShift Theme Token
              </p>
              <p className="font-display text-sm font-bold">
                {activeTheme.label} ({activeGeneration ? `${activeGeneration.startYear}–${activeGeneration.endYear}` : 'Default Studio'})
              </p>
            </div>
          </div>
        </div>

        <p className="mt-6 text-[11px]" style={{ color: 'var(--text-muted)' }}>
          Data anchored on the 11-generation framework (1883–2069) referencing Pew Research Center & McCrindle boundaries.
        </p>
      </div>
    </div>
  );
}
