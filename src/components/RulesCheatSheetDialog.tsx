import {BookOpen, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {useGameState} from '../models/gameState';

interface RulesCheatSheetDialogProps {
  onClose: () => void;
}

type RulesVariant = 'solo' | 'team';

const MULTIPLES_TABLE: Array<[string, string, string]> = [
  ['3 × 1 = 1 000', '4 × 1 = 2 000', '5 × 1 = 4 000'],
  ['3 × 2 = 200', '4 × 2 = 400', '5 × 2 = 800'],
  ['3 × 3 = 300', '4 × 3 = 600', '5 × 3 = 1 200'],
  ['3 × 4 = 400', '4 × 4 = 800', '5 × 4 = 1 600'],
  ['3 × 5 = 500', '4 × 5 = 1 000', '5 × 5 = 2 000'],
  ['3 × 6 = 600', '4 × 6 = 1 200', '5 × 6 = 2 400'],
];

export function RulesCheatSheetDialog({onClose}: RulesCheatSheetDialogProps) {
  const {columns} = useGameState();
  const isTeamMode = columns.some((c) => c.players.length > 1);
  const [variant, setVariant] = useState<RulesVariant>(() =>
    isTeamMode ? 'team' : 'solo',
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const bound1Text = variant === 'team' ? '6 000' : '3 000';
  const bound2Text = variant === 'team' ? '18 000' : '9 000';
  const targetText = variant === 'team' ? '20 000' : '10 000';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-dialog-title"
    >
      <div
        className="w-full max-w-[520px] max-h-[92vh] flex flex-col rounded-[28px] bg-[#ece6f0] p-5 sm:p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-6 h-6 text-[#1976d2] shrink-0" />
            <div>
              <h2
                id="rules-dialog-title"
                className="text-[22px] font-semibold text-[#1d1b20]"
              >
                Jeu des 6 dés
              </h2>
              <p className="text-xs font-medium text-[#49454f]">
                Aide-mémoire des règles et du pointage
              </p>
            </div>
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

        {/* Mode tabs */}
        <div
          className="mt-3.5 grid grid-cols-2 gap-1.5 rounded-full bg-black/10 p-1"
          role="tablist"
          aria-label="Mode de jeu"
        >
          <button
            type="button"
            role="tab"
            aria-selected={variant === 'solo'}
            onClick={() => setVariant('solo')}
            className={`rounded-full py-1.5 px-3 text-sm font-semibold transition-colors cursor-pointer ${
              variant === 'solo'
                ? 'bg-white text-[#1976d2] shadow-xs'
                : 'text-[#49454f] hover:text-[#1d1b20]'
            }`}
          >
            Individuel (10 000)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={variant === 'team'}
            onClick={() => setVariant('team')}
            className={`rounded-full py-1.5 px-3 text-sm font-semibold transition-colors cursor-pointer ${
              variant === 'team'
                ? 'bg-white text-[#1976d2] shadow-xs'
                : 'text-[#49454f] hover:text-[#1d1b20]'
            }`}
          >
            Équipe 2 vs 2 (20 000)
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="mt-3.5 flex-1 min-h-0 overflow-y-auto pr-1 space-y-4">
          {/* Rules */}
          <div className="rounded-2xl bg-white/90 border border-black/10 p-4 space-y-2 text-[14px] leading-relaxed text-[#1d1b20]">
            {variant === 'team' && (
              <p className="font-bold text-[#1976d2] underline underline-offset-2">
                En équipe de deux contre deux
              </p>
            )}
            <p className="font-medium">Besoin de 1 000 points pour partir.</p>
            <p>
              Lancez les dés et jouez tant qu&apos;il y a des points, arrêtez
              quand vous voulez et inscrivez vos points.
            </p>
            <p>
              Si au dernier lancé vous n&apos;avez pas de point, vous perdez vos
              points sur la table.
            </p>
            <p>
              Après <span className="font-semibold">{bound1Text} points</span>,
              lorsque le joueur a terminé, le joueur suivant peut jouer avec les
              dés restants. S&apos;il y a des points, il les ajoute et les
              inscrit à son pointage. S&apos;il n&apos;y a pas de points, il
              perd les points et perd son tour.
            </p>
            <p>
              À partir de{' '}
              <span className="font-semibold">{bound2Text} points</span>, tous
              les points comptent.
            </p>
            <p>
              Vous devez terminer à{' '}
              <span className="font-semibold">{targetText} points précis</span>{' '}
              pour gagner la partie. On soustrait du pointage les points obtenus
              si on dépasse {targetText} points.
            </p>
          </div>

          {/* Dice Scoring */}
          <div className="rounded-2xl bg-white/90 border border-black/10 p-4">
            <h3 className="text-center text-base font-bold text-[#1d1b20]">
              Pointage des dés :
            </h3>

            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[14px] text-[#1d1b20]">
              <div className="rounded-xl bg-[#f7f2fa] px-3 py-2 flex items-center justify-between gap-2">
                <span className="font-semibold">1 = 100 points</span>
                <span className="font-semibold">5 = 50 points</span>
              </div>
              <div className="rounded-xl bg-[#f7f2fa] px-3 py-2 flex items-center justify-between gap-2">
                <span className="font-semibold">1 à 5 / 2 à 6 = 500</span>
                <span className="font-semibold">1 à 6 = 1 000</span>
              </div>
            </div>

            <div className="mt-3 overflow-hidden rounded-xl border border-gray-400">
              <table className="w-full border-collapse text-center text-[13px] sm:text-[14px] tabular-nums">
                <tbody>
                  {MULTIPLES_TABLE.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className={rIdx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className="border border-gray-300 px-2 py-1.5 font-medium text-[#1d1b20]"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-3 rounded-xl bg-[#e8f5e9] border border-[#4caf50]/50 px-3 py-2 text-center text-[14px] font-semibold text-[#1b5e20]">
              6 dés pareils, vous gagnez la partie automatiquement.
            </p>

            <p className="mt-3 text-center text-base font-extrabold tracking-wide text-[#0d47a1]">
              AMUSEZ-VOUS !!!!!
            </p>
          </div>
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
