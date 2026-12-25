import {X} from 'lucide-react';
import React, {useEffect} from 'react';
import {formatScore, useGameState} from '../models/gameState';

interface FullHistoryDialogProps {
  columnIndex: number;
  onClose: () => void;
}

export function FullHistoryDialog({columnIndex, onClose}: FullHistoryDialogProps) {
  const {columns} = useGameState();
  const col = columns[columnIndex];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!col) return null;

  const playerNames = col.players
    .map((p) => p.name.trim())
    .filter(Boolean)
    .join(', ');

  const positiveTurns = col.history
    .filter((entry) => !entry.isSubtraction)
    .map((entry) => entry.points);
  const bestTurn =
    positiveTurns.length > 0 ? Math.max(...positiveTurns) : 0;
  const zeroCount = col.history.filter((entry) => entry.points === 0).length;
  const overshootCount = col.history.filter((entry) => entry.isOvershoot).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="full-history-dialog-title"
    >
      <div
        className="w-full max-w-[430px] max-h-[90vh] flex flex-col rounded-[28px] bg-[#ece6f0] p-5 sm:p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2
              id="full-history-dialog-title"
              className="text-[22px] font-medium text-[#1d1b20]"
            >
              Historique complet
            </h2>
            <p className="mt-0.5 text-sm font-semibold text-[#1976d2]">
              Équipe {columnIndex + 1}
              {playerNames ? ` - ${playerNames}` : ''} ({col.pointCount} coups)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="rounded-full p-1.5 text-[#49454f] hover:bg-black/5 active:bg-black/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Simple Stats */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-white/85 px-2.5 py-2 text-center border border-black/5">
            <p className="text-[11px] font-medium text-[#49454f]">
              Meilleur coup
            </p>
            <p className="mt-0.5 text-base font-bold text-[#1d1b20] tabular-nums">
              {formatScore(bestTurn)}
            </p>
          </div>
          <div className="rounded-2xl bg-white/85 px-2.5 py-2 text-center border border-black/5">
            <p className="text-[11px] font-medium text-[#49454f]">
              Coups à zéro
            </p>
            <p className="mt-0.5 text-base font-bold text-[#1d1b20] tabular-nums">
              {zeroCount}
            </p>
          </div>
          <div className="rounded-2xl bg-white/85 px-2.5 py-2 text-center border border-black/5">
            <p className="text-[11px] font-medium text-[#49454f]">
              Dépassements
            </p>
            <p className="mt-0.5 text-base font-bold text-red-600 tabular-nums">
              {overshootCount}
            </p>
          </div>
        </div>

        {/* Complete History Table */}
        <div className="mt-4 flex-1 min-h-0 overflow-y-auto rounded-2xl bg-white/90 border border-black/10 px-3 py-2">
          {col.history.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#49454f]">
              Aucun coup enregistré pour le moment.
            </p>
          ) : (
            <div
              className={`grid gap-x-2 text-right tabular-nums ${
                col.players.length > 1
                  ? 'grid-cols-[44px_1fr_1fr_1fr]'
                  : 'grid-cols-[54px_1fr_1fr]'
              }`}
            >
              <span className="sticky top-0 bg-white/95 text-xs font-semibold text-gray-500 text-left py-1.5 border-b border-gray-200">
                Coup
              </span>
              {col.players.length > 1 && (
                <span className="sticky top-0 bg-white/95 text-xs font-semibold text-gray-500 text-left py-1.5 border-b border-gray-200">
                  Joueur
                </span>
              )}
              <span className="sticky top-0 bg-white/95 text-xs font-semibold text-gray-500 py-1.5 border-b border-gray-200">
                Points
              </span>
              <span className="sticky top-0 bg-white/95 text-xs font-semibold text-gray-500 py-1.5 border-b border-gray-200">
                Total
              </span>
              {col.history.map((entry) => {
                const playerIdx =
                  (entry.turnNumber - 1) % col.players.length;
                const turnPlayerName =
                  col.players[playerIdx]?.name.trim() ||
                  `Joueur ${playerIdx + 1}`;

                return (
                  <React.Fragment key={entry.turnNumber}>
                    <span className="text-[15px] text-gray-600 text-left py-1 border-b border-gray-100">
                      {entry.turnNumber}
                    </span>
                    {col.players.length > 1 && (
                      <span className="text-[14px] font-medium text-[#1d1b20] text-left py-1 border-b border-gray-100 truncate">
                        {turnPlayerName}
                      </span>
                    )}
                    <span
                      className={`text-[15px] py-1 border-b border-gray-100 ${
                        entry.isSubtraction
                          ? 'text-red-600 font-semibold'
                          : 'text-[#1d1b20]'
                      }`}
                    >
                      {entry.isSubtraction
                        ? `-${formatScore(Math.abs(entry.points))}`
                        : formatScore(entry.points)}
                    </span>
                    <span className="text-[15px] font-medium text-[#1d1b20] py-1 border-b border-gray-100">
                      {formatScore(entry.totalAfter)}
                    </span>
                  </React.Fragment>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-[#fef7ff] px-5 py-2 text-[15px] font-medium text-[#1976d2] shadow-sm hover:bg-blue-50 active:bg-blue-100 cursor-pointer"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
