import React from 'react';
import { X, Copy, Check, Terminal } from 'lucide-react';
import { hudAudio } from '../utils/audioHud';

interface TerminalReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  reportText: string;
  onCopy: () => void;
  copied: boolean;
}

export const TerminalReportModal: React.FC<TerminalReportModalProps> = ({
  isOpen,
  onClose,
  reportText,
  onCopy,
  copied,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-950 border border-cyan-500/60 rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-[0_0_30px_rgba(6,182,212,0.2)] overflow-hidden font-mono">
        {/* Terminal Title Bar */}
        <div className="flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800 text-slate-200">
          <div className="flex items-center gap-2 text-xs text-cyan-300 font-bold">
            <Terminal className="w-4 h-4 text-cyan-400" />
            <span>OMNI-SENSE // TACTICAL HUD TERMINAL OUTPUT</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onCopy();
                hudAudio.playBlip(950, 0.04);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
              <span>{copied ? 'COPIED' : 'COPY RAW HUD'}</span>
            </button>
            <button
              onClick={() => {
                onClose();
                hudAudio.playBlip(600, 0.04);
              }}
              className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Monospace Terminal Body */}
        <div className="p-4 overflow-y-auto flex-1 bg-black text-emerald-400 text-xs sm:text-[13px] leading-relaxed select-text font-mono border-t border-slate-900">
          <pre className="whitespace-pre-wrap break-words">{reportText}</pre>
        </div>

        {/* Terminal Footer */}
        <div className="px-4 py-2 bg-slate-900 border-t border-slate-800 text-[11px] text-slate-500 flex justify-between items-center">
          <span>OMNI-SENSE HUD TELEMETRY PROTOCOL v3.8</span>
          <span>STATUS: STREAM SYNCHRONIZED</span>
        </div>
      </div>
    </div>
  );
};
