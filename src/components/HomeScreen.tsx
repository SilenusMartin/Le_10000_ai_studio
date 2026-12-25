import {
  BookOpen,
  Check,
  CheckSquare,
  ChevronDown,
  Dices,
  HelpCircle,
  Menu,
  PlusCircle,
  RotateCcw,
  RotateCw,
  ShieldCheck,
  Square,
  Trophy,
} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {formatScore, useGameState} from '../models/gameState';
import {AddPointsDialog} from './AddPointsDialog';
import {AppGuideDialog} from './AppGuideDialog';
import {FullHistoryDialog} from './FullHistoryDialog';
import {OfflineIndicator} from './OfflineIndicator';
import {PWAInstallButton} from './PWAInstallButton';
import {RulesCheatSheetDialog} from './RulesCheatSheetDialog';
import {ScoreColumnWidget} from './ScoreColumnWidget';

interface NumberInputProps {
  id: string;
  label: string;
  value: number;
  enabled: boolean;
  bgClass?: string;
  borderClass: string;
  onChangeValue: (val: number) => void;
}

function NumberSettingInput({
  id,
  label,
  value,
  enabled,
  bgClass = 'bg-transparent',
  borderClass,
  onChangeValue,
}: NumberInputProps) {
  const [textValue, setTextValue] = useState(value.toString());

  useEffect(() => {
    setTextValue(value.toString());
  }, [value]);

  return (
    <div className="relative w-[150px]">
      <label
        htmlFor={id}
        className="absolute -top-2.5 left-2.5 px-1 text-[13px] text-gray-700 bg-[#fef7ff] rounded-sm pointer-events-none z-10"
      >
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        pattern="-?[0-9]*"
        value={textValue}
        disabled={!enabled}
        onChange={(e) => {
          const next = e.target.value;
          setTextValue(next);
          if (/^-?\d+$/.test(next.trim())) {
            const parsed = Number.parseInt(next.trim(), 10);
            if (Number.isSafeInteger(parsed)) {
              onChangeValue(parsed);
            }
          }
        }}
        onBlur={() => {
          if (!/^-?\d+$/.test(textValue.trim())) {
            setTextValue(value.toString());
          }
        }}
        className={`w-full rounded-[4px] px-3 py-2.5 text-base outline-none transition-colors ${bgClass} ${borderClass} ${
          enabled ? 'text-[#1d1b20]' : 'text-gray-500 cursor-not-allowed'
        }`}
      />
    </div>
  );
}

export function HomeScreen() {
  const {
    targetScore,
    boundary1,
    boundary2,
    confirmationThreshold,
    autoAdvanceDialog,
    columns,
    winningColumnIndex,
    isGameOver,
    hasGameStarted,
    resetGame,
    newTournament,
    resetApp,
    updateTargetScore,
    updateBoundary1,
    updateBoundary2,
    updateConfirmationThreshold,
    updateAutoAdvanceDialog,
    addColumn,
  } = useGameState();

  const [activeDialogColumn, setActiveDialogColumn] = useState<number | null>(null);
  const [activeHistoryColumn, setActiveHistoryColumn] = useState<number | null>(null);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [victoryBannerDismissed, setVictoryBannerDismissed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmationMenuOpen, setConfirmationMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const confirmationOptions: Array<{value: number | null; label: string}> = [
    {value: 1000, label: '1 000'},
    {value: 2000, label: '2 000'},
    {value: 3000, label: '3 000'},
    {value: null, label: 'Aucun'},
  ];

  useEffect(() => {
    if (!isGameOver) {
      setVictoryBannerDismissed(false);
    }
  }, [isGameOver]);

  useEffect(() => {
    if (!menuOpen) {
      setConfirmationMenuOpen(false);
      return;
    }
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (confirmationMenuOpen) {
          setConfirmationMenuOpen(false);
          return;
        }
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen, confirmationMenuOpen]);

  return (
    <div className="min-h-screen flex flex-col bg-[#fef7ff] pt-[env(safe-area-inset-top)]">
      <div className="h-[20px] shrink-0" />

      {/* TopBar */}
      <header className="px-4 pt-4 pb-3 flex items-center gap-2">
        <div className="flex-1 flex flex-wrap items-center gap-x-6 gap-y-3">
          {/* Titre */}
          <div className="flex items-center gap-2">
            <Dices className="w-8 h-8 text-[#2196f3] shrink-0" />
            <h1 className="text-[24px] font-black tracking-[1px] text-[#0d47a1] drop-shadow-[1px_1px_2px_rgba(0,0,0,0.1)]">
              Le 10000 à six dés
            </h1>
          </div>

          {/* Paramètres (Bornes) */}
          <div className="flex flex-wrap gap-x-4 gap-y-3">
            <NumberSettingInput
              id="setting-target"
              label="But:"
              value={targetScore}
              enabled={!hasGameStarted}
              bgClass="bg-[#a5d6a7]"
              borderClass="border border-gray-600"
              onChangeValue={updateTargetScore}
            />
            <NumberSettingInput
              id="setting-boundary-1"
              label="Borne 1:"
              value={boundary1}
              enabled={!hasGameStarted}
              borderClass="border-2 border-[#ffa000]"
              onChangeValue={updateBoundary1}
            />
            <NumberSettingInput
              id="setting-boundary-2"
              label="Borne 2:"
              value={boundary2}
              enabled={!hasGameStarted}
              bgClass="bg-[#fff9c4]"
              borderClass="border border-gray-600"
              onChangeValue={updateBoundary2}
            />
          </div>
        </div>

        {/* Actions & Bouton Menu */}
        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton />
          <div className="relative shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Menu"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className="p-2 rounded-full text-[#1d1b20] hover:bg-black/5 active:bg-black/10 cursor-pointer"
          >
            <Menu className="w-7 h-7" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-1 w-64 rounded-lg bg-[#f3edf7] py-2 shadow-lg ring-1 ring-black/10 z-40"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  resetGame();
                  setMenuOpen(false);
                }}
                className="w-full px-4 py-2.5 flex items-center gap-2 text-[15px] text-[#1d1b20] hover:bg-black/5 cursor-pointer"
              >
                <RotateCw className="w-5 h-5 text-[#2196f3] shrink-0" />
                <span>Nouvelle partie</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  newTournament();
                  setMenuOpen(false);
                }}
                className="w-full px-4 py-2.5 flex items-center gap-2 text-[15px] text-[#1d1b20] hover:bg-black/5 cursor-pointer"
              >
                <Trophy className="w-5 h-5 text-[#ffc107] shrink-0" />
                <span>Nouveau tournoi</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  resetApp();
                  setMenuOpen(false);
                }}
                className="w-full px-4 py-2.5 flex items-center gap-2 text-[15px] text-[#1d1b20] hover:bg-black/5 cursor-pointer"
              >
                <RotateCcw className="w-5 h-5 text-[#f44336] shrink-0" />
                <span>Reset complet</span>
              </button>
              <div className="my-1 h-[1px] bg-black/10" />
              <div>
                <button
                  type="button"
                  role="menuitem"
                  aria-expanded={confirmationMenuOpen}
                  aria-haspopup="menu"
                  onClick={() => setConfirmationMenuOpen((prev) => !prev)}
                  className="w-full px-4 py-2.5 flex items-center justify-between gap-2 text-[15px] text-[#1d1b20] hover:bg-black/5 cursor-pointer"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <ShieldCheck className="w-5 h-5 text-[#1976d2] shrink-0" />
                    <span className="truncate">Confirmation du pointage</span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#49454f] shrink-0 transition-transform ${
                      confirmationMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {confirmationMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Confirmation du pointage"
                    className="bg-black/[0.04] py-1 border-y border-black/5"
                  >
                    {confirmationOptions.map((option) => {
                      const isSelected = confirmationThreshold === option.value;
                      return (
                        <button
                          key={option.label}
                          type="button"
                          role="menuitemradio"
                          aria-checked={isSelected}
                          onClick={() => {
                            updateConfirmationThreshold(option.value);
                            setConfirmationMenuOpen(false);
                            setMenuOpen(false);
                          }}
                          className={`w-full pl-8 pr-4 py-2 flex items-center gap-2 text-[15px] hover:bg-black/5 cursor-pointer ${
                            isSelected
                              ? 'font-semibold text-[#1976d2]'
                              : 'text-[#1d1b20]'
                          }`}
                        >
                          <span className="w-4 h-4 flex items-center justify-center shrink-0">
                            {isSelected && (
                              <Check
                                className="w-4 h-4 text-[#1976d2]"
                                aria-hidden="true"
                              />
                            )}
                          </span>
                          <span>{option.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={autoAdvanceDialog}
                onClick={() => updateAutoAdvanceDialog(!autoAdvanceDialog)}
                className="w-full px-4 py-2.5 flex items-center gap-2 text-[15px] text-[#1d1b20] hover:bg-black/5 cursor-pointer"
              >
                {autoAdvanceDialog ? (
                  <CheckSquare
                    className="w-5 h-5 text-[#1976d2] shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <Square
                    className="w-5 h-5 text-[#49454f] shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span>Avancement automatique</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setRulesOpen(true);
                  setMenuOpen(false);
                }}
                className="w-full px-4 py-2.5 flex items-center gap-2 text-[15px] text-[#1d1b20] hover:bg-black/5 cursor-pointer"
              >
                <BookOpen className="w-5 h-5 text-[#1976d2] shrink-0" />
                <span>Aide-mémoire</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setGuideOpen(true);
                  setMenuOpen(false);
                }}
                className="w-full px-4 py-2.5 flex items-center gap-2 text-[15px] text-[#1d1b20] hover:bg-black/5 cursor-pointer"
              >
                <HelpCircle className="w-5 h-5 text-[#1976d2] shrink-0" />
                <span>Guide d&apos;utilisation</span>
              </button>
            </div>
          )}
          </div>
        </div>
      </header>

      <div className="h-[1px] bg-gray-300" />

      {/* Bandeau de victoire */}
      {isGameOver &&
        winningColumnIndex !== null &&
        !victoryBannerDismissed &&
        (() => {
          const winnerCol = columns[winningColumnIndex];
          const winnerNames = winnerCol
            ? winnerCol.players
                .map((p) => p.name.trim())
                .filter(Boolean)
                .join(', ')
            : '';
          return (
            <div
              role="status"
              aria-live="polite"
              className="mx-3 mt-3 rounded-2xl border border-[#4caf50] bg-[#e8f5e9] px-4 py-3 shadow-sm flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#4caf50] text-white">
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-base sm:text-lg font-bold text-[#1b5e20]">
                    Victoire : Équipe {winningColumnIndex + 1}
                    {winnerNames ? ` - ${winnerNames}` : ''} !
                  </p>
                  <p className="text-sm text-[#2e7d32]">
                    Objectif de {formatScore(targetScore)} points atteint en{' '}
                    {winnerCol?.pointCount ?? 0} coups.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setVictoryBannerDismissed(true)}
                  className="rounded-full border border-[#2e7d32]/40 bg-white px-4 py-2 text-[15px] font-medium text-[#1b5e20] hover:bg-green-50 active:bg-green-100 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={resetGame}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#2e7d32] px-4 py-2 text-[15px] font-medium text-white shadow-sm hover:bg-[#1b5e20] active:bg-[#144718] cursor-pointer"
                >
                  <RotateCw className="w-4 h-4" />
                  <span>Nouvelle partie</span>
                </button>
              </div>
            </div>
          );
        })()}

      {/* Columns & Add Team Button */}
      <main className="flex-1 flex items-start min-h-0">
        <div className="flex-1 overflow-x-auto p-2">
          <div className="flex items-start min-w-max">
            {columns.map((col, index) => (
              <div key={col.id} className="pr-2">
                <ScoreColumnWidget
                  columnIndex={index}
                  onOpenAddPoints={(idx) => setActiveDialogColumn(idx)}
                  onOpenFullHistory={(idx) => setActiveHistoryColumn(idx)}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="w-[60px] shrink-0 flex justify-center pt-4">
          <button
            type="button"
            disabled={hasGameStarted}
            onClick={addColumn}
            title="Ajouter une équipe"
            aria-label="Ajouter une équipe"
            className={
              hasGameStarted
                ? 'text-gray-400 cursor-not-allowed'
                : 'text-[#2196f3] hover:text-[#1976d2] active:scale-95 transition-transform cursor-pointer'
            }
          >
            <PlusCircle
              className={`w-10 h-10 text-white ${
                hasGameStarted ? 'fill-gray-400' : 'fill-[#2196f3]'
              }`}
            />
          </button>
        </div>
      </main>

      {activeDialogColumn !== null && (
        <AddPointsDialog
          key={`${activeDialogColumn}-${columns[activeDialogColumn]?.history.length ?? 0}`}
          columnIndex={activeDialogColumn}
          onAdvanceColumn={(nextIndex) => setActiveDialogColumn(nextIndex)}
          onClose={() => setActiveDialogColumn(null)}
        />
      )}

      {activeHistoryColumn !== null && (
        <FullHistoryDialog
          columnIndex={activeHistoryColumn}
          onClose={() => setActiveHistoryColumn(null)}
        />
      )}

      {rulesOpen && (
        <RulesCheatSheetDialog onClose={() => setRulesOpen(false)} />
      )}

      {guideOpen && (
        <AppGuideDialog onClose={() => setGuideOpen(false)} />
      )}

      <OfflineIndicator />
    </div>
  );
}
