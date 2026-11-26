import React from 'react';
import { X, History, Trash2, ArrowUpRight, ShieldAlert, CheckCircle2, RotateCcw } from 'lucide-react';
import { SavedSimulation } from '../lib/firebase';
import { hudAudio } from '../utils/audioHud';

interface SavedSimulationsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  simulations: SavedSimulation[];
  onSelectSimulation: (sim: SavedSimulation) => void;
  onDeleteSimulation: (id: string) => void;
  isLoading: boolean;
}

export const SavedSimulationsDrawer: React.FC<SavedSimulationsDrawerProps> = ({
  isOpen,
  onClose,
  simulations,
  onSelectSimulation,
  onDeleteSimulation,
  isLoading,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-950 border-l border-cyan-500/50 w-full max-w-md h-full flex flex-col shadow-2xl font-mono text-slate-200">
        {/* Header */}
        <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-cyan-400" />
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                SAVED SIMULATION VAULT
              </h2>
              <span className="text-[10px] text-slate-400">Cloud Firestore Storage</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-slate-200 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3">
          {isLoading ? (
            <div className="text-center py-12 text-xs text-slate-500">
              Accessing encrypted cloud datastore...
            </div>
          ) : simulations.length === 0 ? (
            <div className="text-center py-12 px-4 space-y-2">
              <History className="w-8 h-8 text-slate-700 mx-auto" />
              <p className="text-xs text-slate-400">No saved simulation archives in your cloud vault.</p>
              <p className="text-[11px] text-slate-600">
                Click "SAVE TO CLOUD" on any simulated mission to persist it permanently.
              </p>
            </div>
          ) : (
            simulations.map((sim) => (
              <div
                key={sim.id}
                className="bg-slate-900/90 border border-slate-800 hover:border-cyan-500/60 rounded-xl p-3 text-xs transition group space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] text-slate-500 block">
                      {new Date(sim.timestamp).toLocaleString()}
                    </span>
                    <h3 className="font-bold text-slate-200 truncate mt-0.5">
                      {sim.locationType || 'Unassigned Location'}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1">
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded border font-bold ${
                        sim.threatTier === 'CRITICAL'
                          ? 'bg-red-950/80 text-red-300 border-red-500/50'
                          : sim.threatTier === 'HIGH'
                          ? 'bg-amber-950/80 text-amber-300 border-amber-500/50'
                          : 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50'
                      }`}
                    >
                      {sim.threatTier}
                    </span>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSimulation(sim.id);
                      }}
                      className="p-1 rounded text-slate-500 hover:text-red-400 hover:bg-slate-800 transition"
                      title="Delete archive"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-slate-400 text-[11px] line-clamp-2">
                  {sim.scenarioDescription}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px]">
                  <span className="text-slate-500">
                    HR: {sim.telemetry?.heartRate} bpm | Stress: {sim.telemetry?.stressIndex}/100
                  </span>

                  <button
                    onClick={() => {
                      onSelectSimulation(sim);
                      hudAudio.playScanComplete();
                      onClose();
                    }}
                    className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300 font-bold transition"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>RESTORE</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
