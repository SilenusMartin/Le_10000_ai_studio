import {
  AlertTriangle,
  Angry,
  Delete,
  GripHorizontal,
  Keyboard,
  Trophy,
} from 'lucide-react';
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  AddPointsOptions,
  formatScore,
  getCurrentPlayerIndex,
  getMissingScore,
  getMissingScoreStyle,
  getZoneInfo,
  hasColumnScoredNonZero,
  useGameState,
} from '../models/gameState';

interface AddPointsDialogProps {
  columnIndex: number;
  onAdvanceColumn: (nextColumnIndex: number) => void;
  onClose: () => void;
}

interface DialogOffset {
  x: number;
  y: number;
}

type PendingAction =
  | {type: 'highScore'; points: number}
  | {type: 'victory'; points: number};

const CUSTOM_KEYPAD_STORAGE_KEY = 'dix_mille_custom_keypad_enabled';
const VIEWPORT_MARGIN = 8;

// Conserve la position choisie par l'utilisateur pendant la session
let savedDialogOffset: DialogOffset = {x: 0, y: 0};

function loadKeypadPreference(): boolean {
  try {
    return window.localStorage.getItem(CUSTOM_KEYPAD_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function saveKeypadPreference(enabled: boolean): void {
  try {
    window.localStorage.setItem(
      CUSTOM_KEYPAD_STORAGE_KEY,
      enabled ? 'true' : 'false',
    );
  } catch {
    // Ignore storage errors (e.g. private browsing restrictions)
  }
}

function evaluateSimpleFormula(input: string): number | null {
  const compact = input.trim().replace(/\s*([+-])\s*/g, '$1');
  if (compact.length === 0) return null;
  if (!/^[+-]?\d+(?:[+-]\d+)*$/.test(compact)) {
    return null;
  }

  const tokens = compact.match(/[+-]?\d+/g);
  if (!tokens) return null;

  let total = 0;
  for (const token of tokens) {
    const num = Number.parseInt(token, 10);
    if (!Number.isSafeInteger(num)) return null;
    total += num;
    if (!Number.isSafeInteger(total)) return null;
  }
  return total;
}

export function AddPointsDialog({
  columnIndex,
  onAdvanceColumn,
  onClose,
}: AddPointsDialogProps) {
  const {
    columns,
    targetScore,
    boundary1,
    boundary2,
    confirmationThreshold,
    autoAdvanceDialog,
    addPoints,
  } = useGameState();
  const [rawValue, setRawValue] = useState('');
  const [errorText, setErrorText] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(
    null,
  );
  const [useCustomKeypad, setUseCustomKeypad] = useState<boolean>(() =>
    loadKeypadPreference(),
  );
  const [offset, setOffset] = useState<DialogOffset>(() => savedDialogOffset);
  const [isDragging, setIsDragging] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef<DialogOffset>(offset);
  const justDraggedRef = useRef(false);

  offsetRef.current = offset;

  const col = columns[columnIndex];
  const activePlayerIndex = col ? getCurrentPlayerIndex(col) : 0;
  const activePlayerName = col
    ? col.players[activePlayerIndex]?.name.trim() ?? ''
    : '';

  const formulaPreview = useMemo(() => {
    const compact = rawValue.trim().replace(/\s*([+-])\s*/g, '$1');
    if (!/\d[+-]\d/.test(compact)) return null;
    return evaluateSimpleFormula(rawValue);
  }, [rawValue]);

  const clampOffset = useCallback(
    (candidate: DialogOffset, currentApplied: DialogOffset): DialogOffset => {
      const el = dialogRef.current;
      if (!el) return candidate;

      const rect = el.getBoundingClientRect();
      const naturalLeft = rect.left - currentApplied.x;
      const naturalTop = rect.top - currentApplied.y;

      const minX = VIEWPORT_MARGIN - naturalLeft;
      const maxX = Math.max(
        minX,
        window.innerWidth - VIEWPORT_MARGIN - rect.width - naturalLeft,
      );
      const minY = VIEWPORT_MARGIN - naturalTop;
      const maxY = Math.max(
        minY,
        window.innerHeight - VIEWPORT_MARGIN - rect.height - naturalTop,
      );

      return {
        x: Math.min(Math.max(candidate.x, minX), maxX),
        y: Math.min(Math.max(candidate.y, minY), maxY),
      };
    },
    [],
  );

  // Recale dans l'écran si la hauteur change (ouverture clavier) ou si la fenêtre est redimensionnée
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const current = offsetRef.current;
      const clamped = clampOffset(current, current);
      if (clamped.x !== current.x || clamped.y !== current.y) {
        savedDialogOffset = clamped;
        setOffset(clamped);
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [useCustomKeypad, columnIndex, errorText, pendingAction, clampOffset]);

  useEffect(() => {
    const handleResize = () => {
      const current = offsetRef.current;
      const clamped = clampOffset(current, current);
      if (clamped.x !== current.x || clamped.y !== current.y) {
        savedDialogOffset = clamped;
        setOffset(clamped);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [clampOffset]);

  useEffect(() => {
    setRawValue('');
    setErrorText(null);
    setPendingAction(null);
    if (useCustomKeypad) {
      inputRef.current?.blur();
      return;
    }
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 20);
    return () => window.clearTimeout(timer);
  }, [columnIndex, useCustomKeypad]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (pendingAction) {
          setPendingAction(null);
          return;
        }
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, pendingAction]);

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();

    const startPointerX = e.clientX;
    const startPointerY = e.clientY;
    const startOffset = offsetRef.current;
    let moved = false;

    setIsDragging(true);

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startPointerX;
      const dy = moveEvent.clientY - startPointerY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        moved = true;
      }

      const clamped = clampOffset(
        {x: startOffset.x + dx, y: startOffset.y + dy},
        offsetRef.current,
      );
      savedDialogOffset = clamped;
      setOffset(clamped);
    };

    const handlePointerEnd = () => {
      setIsDragging(false);
      if (moved) {
        justDraggedRef.current = true;
        window.setTimeout(() => {
          justDraggedRef.current = false;
        }, 50);
      }
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerEnd);
      window.removeEventListener('pointercancel', handlePointerEnd);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerEnd);
    window.addEventListener('pointercancel', handlePointerEnd);
  };

  if (!col) return null;

  const missingScore = getMissingScore(col, targetScore);
  const missingStyle = getMissingScoreStyle(missingScore);
  const zoneInfo = getZoneInfo(col.totalScore, boundary1, boundary2, targetScore);

  const toggleCustomKeypad = () => {
    setUseCustomKeypad((prev) => {
      const next = !prev;
      saveKeypadPreference(next);
      return next;
    });
  };

  const executeAddPoints = (points: number, options?: AddPointsOptions) => {
    const result = addPoints(columnIndex, points, options);
    if (!result.added) return;

    setPendingAction(null);
    setRawValue('');
    setErrorText(null);
    if (result.gameOver || !autoAdvanceDialog) {
      onClose();
    } else {
      onAdvanceColumn((columnIndex + 1) % columns.length);
    }
  };

  const commitPoints = (points: number) => {
    if (points % 50 !== 0) {
      setErrorText('Seuls les multiples de 50 sont autorisés');
      return;
    }

    if (!hasColumnScoredNonZero(col) && points !== 0 && points < 1000) {
      setErrorText("Le premier score (autre que 0) doit être d'au moins 1 000");
      return;
    }

    if (confirmationThreshold !== null && points > confirmationThreshold) {
      setPendingAction({type: 'highScore', points});
      return;
    }

    executeAddPoints(points);
  };

  const handleVictoryClick = () => {
    if (missingScore <= 0) return;
    setErrorText(null);
    setPendingAction({type: 'victory', points: missingScore});
  };

  const handleConfirmPendingAction = () => {
    if (!pendingAction) return;
    if (pendingAction.type === 'victory') {
      executeAddPoints(pendingAction.points, {bypassOpeningMinimum: true});
    } else {
      executeAddPoints(pendingAction.points);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (pendingAction) return;
    setErrorText(null);

    const valStr = rawValue.trim();
    if (valStr.length === 0) return;

    const evaluated = evaluateSimpleFormula(valStr);
    if (evaluated === null) {
      setErrorText(
        'Veuillez saisir un nombre ou une formule valide (ex. 500+400)',
      );
      return;
    }

    commitPoints(evaluated);
  };

  const handleKeypadDigit = (digitStr: string) => {
    if (errorText) setErrorText(null);
    setRawValue((prev) => {
      if (digitStr === '00') {
        if (prev.length === 0 || prev.endsWith('+') || prev.endsWith('-')) {
          return `${prev}0`;
        }
        const lastSegment = prev.split(/[+-]/).pop() ?? '';
        if (lastSegment === '0') {
          return prev;
        }
        return `${prev}00`;
      }

      const lastSegment = prev.split(/[+-]/).pop() ?? '';
      if (lastSegment === '0') {
        if (digitStr === '0') return prev;
        return `${prev.slice(0, -1)}${digitStr}`;
      }
      return `${prev}${digitStr}`;
    });
  };

  const handleKeypadOperator = (op: '+' | '-') => {
    if (errorText) setErrorText(null);
    setRawValue((prev) => {
      if (prev.length === 0) {
        return op === '-' ? '-' : '';
      }
      const lastChar = prev.slice(-1);
      if (lastChar === '+' || lastChar === '-') {
        if (prev.length === 1 && op === '+') {
          return '';
        }
        return `${prev.slice(0, -1)}${op}`;
      }
      return `${prev}${op}`;
    });
  };

  const handleKeypadBackspace = () => {
    if (errorText) setErrorText(null);
    setRawValue((prev) => prev.slice(0, -1));
  };

  const handleKeypadClear = () => {
    if (errorText) setErrorText(null);
    setRawValue('');
  };

  const keyBtnClass =
    'h-12 rounded-xl bg-white text-lg font-semibold text-[#1d1b20] shadow-xs border border-black/10 hover:bg-blue-50 active:bg-blue-100 active:scale-[0.98] transition select-none flex items-center justify-center cursor-pointer';
  const opBtnClass =
    'h-12 rounded-xl bg-[#d3e3fd] text-xl font-bold text-[#0d47a1] shadow-xs border border-[#1976d2]/20 hover:bg-[#c2d7fa] active:bg-[#b0cbf8] active:scale-[0.98] transition select-none flex items-center justify-center cursor-pointer';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4"
      onClick={() => {
        if (justDraggedRef.current) return;
        onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-points-dialog-title"
    >
      <div
        ref={dialogRef}
        style={{transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`}}
        className={`w-full max-w-[390px] max-h-[94vh] overflow-y-auto rounded-[28px] bg-[#ece6f0] p-5 sm:p-6 shadow-xl ${
          isDragging ? 'ring-2 ring-[#1976d2]/50' : ''
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <div
            onPointerDown={handleDragStart}
            title="Glisser pour déplacer la fenêtre"
            className={`flex-1 min-w-0 flex items-center gap-2 py-0.5 touch-none select-none ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            <GripHorizontal className="w-5 h-5 text-[#49454f]/70 shrink-0" />
            <h2
              id="add-points-dialog-title"
              className="text-[24px] font-medium text-[#1d1b20] truncate"
            >
              Ajouter des points
            </h2>
          </div>

          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={toggleCustomKeypad}
            aria-pressed={useCustomKeypad}
            title={
              useCustomKeypad
                ? 'Revenir au clavier système'
                : 'Activer le clavier sur mesure'
            }
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
              useCustomKeypad
                ? 'bg-[#1976d2] text-white shadow-xs hover:bg-[#1565c0]'
                : 'bg-white/80 text-[#49454f] border border-black/15 hover:bg-white'
            }`}
          >
            <Keyboard className="w-4 h-4" />
            <span>Clavier</span>
          </button>
        </div>

        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          <p className="text-base font-semibold text-[#1976d2]">
            Équipe {columnIndex + 1}
            {activePlayerName ? ` - ${activePlayerName}` : ''}
          </p>
          {col.players.length > 1 && (
            <span className="rounded-full bg-[#1976d2]/12 px-2 py-0.5 text-xs font-semibold text-[#0d47a1]">
              Joueur {activePlayerIndex + 1}/{col.players.length}
            </span>
          )}
        </div>

        <div
          className={`mt-2 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${zoneInfo.pillClass}`}
        >
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${zoneInfo.dotClass}`}
          />
          <span>{zoneInfo.dialogLabel}</span>
        </div>

        <div
          className={`mt-2 flex items-center justify-between rounded-xl border px-3 py-2 text-sm font-bold transition-colors ${missingStyle.dialogBoxClass} ${missingStyle.textClass}`}
        >
          <span>Points manquants</span>
          <span className="text-base tabular-nums">
            {formatScore(missingScore)}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-3.5">
          <div className="mb-4">
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="points-input"
                className={`block text-sm font-medium ${
                  errorText ? 'text-[#b3261e]' : 'text-[#49454f]'
                }`}
              >
                Valeur à ajouter
              </label>
              {formulaPreview !== null && (
                <span className="text-sm font-semibold text-[#1976d2] tabular-nums">
                  = {formatScore(formulaPreview)}
                </span>
              )}
            </div>
            <input
              ref={inputRef}
              id="points-input"
              type="text"
              inputMode={useCustomKeypad ? 'none' : 'text'}
              readOnly={useCustomKeypad || Boolean(pendingAction)}
              placeholder={
                useCustomKeypad
                  ? 'Utilisez le clavier ci-dessous'
                  : 'Ex : 1000 ou 500+400'
              }
              value={rawValue}
              onChange={(e) => {
                if (useCustomKeypad || pendingAction) return;
                setRawValue(e.target.value);
                if (errorText) setErrorText(null);
              }}
              className={`mt-1 w-full border-b-2 py-1.5 text-xl font-semibold text-[#1d1b20] placeholder:text-sm placeholder:font-normal placeholder:text-gray-400 outline-none ${
                useCustomKeypad || pendingAction
                  ? 'bg-white/60 rounded-t-md px-2 cursor-default select-none'
                  : 'bg-transparent'
              } ${errorText ? 'border-[#b3261e]' : 'border-[#1976d2]'}`}
              autoComplete="off"
            />
            {errorText && (
              <p className="mt-1.5 text-sm text-[#b3261e]" role="alert">
                {errorText}
              </p>
            )}
          </div>

          {pendingAction ? (
            <div
              role="alertdialog"
              aria-live="polite"
              className={`rounded-2xl border p-3.5 ${
                pendingAction.type === 'victory'
                  ? 'border-[#4caf50]/50 bg-[#e8f5e9]'
                  : 'border-amber-400 bg-amber-50'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {pendingAction.type === 'victory' ? (
                  <Trophy className="w-5 h-5 text-[#1b5e20] shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                )}
                <div className="text-sm text-[#1d1b20]">
                  {pendingAction.type === 'victory' ? (
                    <p className="font-semibold text-[#1b5e20]">
                      Confirmer la victoire immédiate en appliquant les{' '}
                      {formatScore(pendingAction.points)} points manquants ?
                    </p>
                  ) : (
                    <>
                      <p className="font-semibold text-amber-950">
                        Confirmer l&apos;ajout de{' '}
                        {formatScore(pendingAction.points)} points ?
                      </p>
                      {col.totalScore + pendingAction.points > targetScore && (
                        <p className="mt-1 text-xs font-medium text-red-700">
                          Dépassement de l&apos;objectif : -
                          {formatScore(pendingAction.points)} points seront
                          soustraits.
                        </p>
                      )}
                    </>
                  )}
                </div>
              </div>

              <div className="mt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPendingAction(null)}
                  className="rounded-full px-4 py-1.5 text-sm font-medium text-[#49454f] hover:bg-black/5 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleConfirmPendingAction}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold text-white shadow-xs cursor-pointer ${
                    pendingAction.type === 'victory'
                      ? 'bg-[#2e7d32] hover:bg-[#1b5e20]'
                      : 'bg-[#1976d2] hover:bg-[#1565c0]'
                  }`}
                >
                  Confirmer
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => commitPoints(0)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#1976d2]/40 bg-white/80 px-3.5 py-2 text-[15px] font-medium text-[#1976d2] hover:bg-blue-50 active:bg-blue-100 cursor-pointer"
                >
                  <Angry className="w-4 h-4 shrink-0" />
                  <span>Zéro</span>
                </button>

                <button
                  type="button"
                  disabled={missingScore <= 0}
                  onClick={handleVictoryClick}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[15px] font-semibold transition-colors ${
                    missingScore <= 0
                      ? 'border-gray-300 bg-gray-200 text-gray-400 cursor-not-allowed'
                      : 'border-[#2e7d32]/40 bg-[#e8f5e9] text-[#1b5e20] hover:bg-[#dcedc8] active:bg-[#c8e6c9] cursor-pointer'
                  }`}
                >
                  <Trophy className="w-4 h-4 shrink-0" />
                  <span>Victoire !</span>
                </button>
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full px-4 py-2 text-[15px] font-medium text-[#1976d2] hover:bg-blue-50 active:bg-blue-100 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#fef7ff] px-5 py-2 text-[15px] font-medium text-[#1976d2] shadow-sm hover:bg-blue-50 active:bg-blue-100 cursor-pointer"
                >
                  OK
                </button>
              </div>
            </div>
          )}

          {useCustomKeypad && (
            <div
              className={`mt-4 pt-3.5 border-t border-black/10 grid grid-cols-4 gap-2 ${
                pendingAction ? 'pointer-events-none opacity-45' : ''
              }`}
              aria-disabled={Boolean(pendingAction)}
              role="group"
              aria-label="Clavier numérique personnalisé"
            >
              {['7', '8', '9'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => handleKeypadDigit(d)}
                  className={keyBtnClass}
                >
                  {d}
                </button>
              ))}
              <button
                type="button"
                onClick={handleKeypadBackspace}
                aria-label="Effacer le dernier caractère"
                title="Effacer"
                className="h-12 rounded-xl bg-amber-100 text-amber-900 shadow-xs border border-amber-300/60 hover:bg-amber-200 active:scale-[0.98] transition select-none flex items-center justify-center cursor-pointer"
              >
                <Delete className="w-5 h-5" />
              </button>

              {['4', '5', '6'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => handleKeypadDigit(d)}
                  className={keyBtnClass}
                >
                  {d}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleKeypadOperator('+')}
                aria-label="Plus"
                className={opBtnClass}
              >
                +
              </button>

              {['1', '2', '3'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => handleKeypadDigit(d)}
                  className={keyBtnClass}
                >
                  {d}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleKeypadOperator('-')}
                aria-label="Moins"
                className={opBtnClass}
              >
                -
              </button>

              <button
                type="button"
                onClick={handleKeypadClear}
                aria-label="Tout effacer"
                title="Tout effacer"
                className="h-12 rounded-xl bg-red-50 text-base font-bold text-red-700 shadow-xs border border-red-200 hover:bg-red-100 active:scale-[0.98] transition select-none flex items-center justify-center cursor-pointer"
              >
                C
              </button>
              <button
                type="button"
                onClick={() => handleKeypadDigit('0')}
                className={`${keyBtnClass} col-span-2`}
              >
                0
              </button>
              <button
                type="button"
                onClick={() => handleKeypadDigit('00')}
                className={keyBtnClass}
              >
                00
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
