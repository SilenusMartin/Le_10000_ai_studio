import {
  Angry,
  BookOpen,
  Calculator,
  CheckCircle2,
  GripHorizontal,
  HelpCircle,
  History,
  Menu,
  Trophy,
  Undo2,
  Users,
  WifiOff,
  X,
} from 'lucide-react';
import {useEffect} from 'react';

interface AppGuideDialogProps {
  onClose: () => void;
}

export function AppGuideDialog({onClose}: AppGuideDialogProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-guide-dialog-title"
    >
      <div
        className="w-full max-w-[540px] max-h-[92vh] flex flex-col rounded-[28px] bg-[#ece6f0] p-5 sm:p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="w-6 h-6 text-[#1976d2] shrink-0" />
            <div>
              <h2
                id="app-guide-dialog-title"
                className="text-[22px] font-semibold text-[#1d1b20]"
              >
                Guide d&apos;utilisation
              </h2>
              <p className="text-xs font-medium text-[#49454f]">
                Découvrir toutes les fonctionnalités de l&apos;application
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

        {/* Scrollable Content */}
        <div className="mt-4 flex-1 min-h-0 overflow-y-auto pr-1 space-y-3.5 text-[14px] leading-relaxed text-[#1d1b20]">
          {/* 1. Préparer la partie */}
          <section className="rounded-2xl bg-white/90 border border-black/10 p-4 space-y-2">
            <h3 className="flex items-center gap-2 text-[15px] font-bold text-[#1976d2]">
              <Users className="w-4 h-4 shrink-0" />
              <span>1. Préparer la partie</span>
            </h3>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                Saisissez le nom de chaque joueur (obligatoire pour débloquer
                l&apos;ajout de points).
              </li>
              <li>
                Utilisez le bouton <span className="font-semibold">+</span> à
                droite pour ajouter une équipe, ou l&apos;icône rouge pour
                retirer une équipe supplémentaire.
              </li>
              <li>
                Cliquez sur <span className="font-semibold">Ajouter joueur</span>{' '}
                pour jouer en équipe. Toutes les équipes doivent avoir le même
                nombre de joueurs.
              </li>
              <li>
                Les champs <span className="font-semibold">But</span>,{' '}
                <span className="font-semibold">Borne 1</span> et{' '}
                <span className="font-semibold">Borne 2</span> s&apos;ajustent
                automatiquement (<span className="font-medium">10 000 / 3 000 / 9 000</span>{' '}
                en solo, <span className="font-medium">20 000 / 6 000 / 18 000</span>{' '}
                en équipe). Ils restent modifiables avant le premier coup
                (<span className="italic">But &gt; Borne 2 &gt; Borne 1</span>).
              </li>
            </ul>
          </section>

          {/* 2. Tour par tour */}
          <section className="rounded-2xl bg-white/90 border border-black/10 p-4 space-y-2">
            <h3 className="flex items-center gap-2 text-[15px] font-bold text-[#1976d2]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>2. Déroulement et rotation des tours</span>
            </h3>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                Au départ, aucune équipe n&apos;est mise en évidence : la
                première équipe à saisir un score démarre la partie.
              </li>
              <li>
                Le tour avance ensuite automatiquement d&apos;une équipe à
                l&apos;autre avec le cadre bleu et la mention{' '}
                <span className="font-semibold text-[#1976d2]">À jouer</span>.
              </li>
              <li>
                En mode équipe, la rotation alterne aussi entre les joueurs
                (ex. Équipe 1 - Joueur 1, Équipe 2 - Joueur 1, Équipe 1 -
                Joueur 2, Équipe 2 - Joueur 2, etc.).
              </li>
            </ul>
          </section>

          {/* 3. Ajouter des points */}
          <section className="rounded-2xl bg-white/90 border border-black/10 p-4 space-y-2">
            <h3 className="flex items-center gap-2 text-[15px] font-bold text-[#1976d2]">
              <Calculator className="w-4 h-4 shrink-0" />
              <span>3. Fenêtre « Ajouter des points »</span>
            </h3>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <GripHorizontal className="inline w-4 h-4 text-[#49454f] align-text-bottom mr-1" />
                <span className="font-semibold">Déplaçable</span> : glissez le
                titre de la fenêtre pour voir les cartes en dessous (la
                position est conservée durant la session).
              </li>
              <li>
                <span className="font-semibold">Formules simples</span> : entrez
                un nombre ou une addition/soustraction (ex.{' '}
                <span className="font-mono text-[13px] bg-black/5 px-1 rounded">
                  500+400
                </span>
                ) avec aperçu du résultat.
              </li>
              <li>
                <span className="font-semibold">Clavier intégré</span> : le
                bouton <span className="font-semibold">Clavier</span> affiche un
                pavé numérique sur mesure (choix mémorisé automatiquement).
              </li>
              <li>
                <span className="font-semibold">Règles de saisie</span> : seuls
                les <span className="font-semibold">multiples de 50</span> sont
                autorisés. Le premier score autre que 0 doit être d&apos;au
                moins <span className="font-semibold">1 000</span>. Si le score
                dépasse le But, il est automatiquement{' '}
                <span className="font-semibold text-red-600">soustrait</span>.
              </li>
              <li>
                <Angry className="inline w-4 h-4 text-[#1976d2] align-text-bottom mr-1" />
                <span className="font-semibold">Zéro</span> : enregistre un
                coup nul rapidement.
              </li>
              <li>
                <Trophy className="inline w-4 h-4 text-[#2e7d32] align-text-bottom mr-1" />
                <span className="font-semibold text-[#1b5e20]">
                  Victoire !
                </span>{' '}
                : applique automatiquement les points manquants après
                confirmation (ex. 6 dés pareils).
              </li>
            </ul>
          </section>

          {/* 4. Repères visuels et historique */}
          <section className="rounded-2xl bg-white/90 border border-black/10 p-4 space-y-2">
            <h3 className="flex items-center gap-2 text-[15px] font-bold text-[#1976d2]">
              <History className="w-4 h-4 shrink-0" />
              <span>4. Repères visuels, historique et annulation</span>
            </h3>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <span className="font-semibold">Indicateur de zone</span> :
                affiché sur chaque carte et dans la fenêtre de saisie selon vos
                valeurs de Borne 1, Borne 2 et But (départ, jeu normal,{' '}
                <span className="italic">Dés restants disponibles</span>,{' '}
                <span className="italic">Tous les points comptent</span>,
                victoire).
              </li>
              <li>
                <span className="font-semibold">Points manquants</span> :
                surlignés en{' '}
                <span className="px-1.5 py-0.5 rounded bg-yellow-300 text-black font-bold text-[13px]">
                  jaune
                </span>{' '}
                entre 2 000 et 1 001 points restants, et en{' '}
                <span className="px-1.5 py-0.5 rounded bg-red-600 text-white font-bold text-[13px]">
                  rouge
                </span>{' '}
                à 1 000 points ou moins.
              </li>
              <li>
                <span className="font-semibold">Historique</span> : les 3
                derniers coups apparaissent sur la carte. Cliquez sur{' '}
                <span className="font-semibold text-[#1976d2]">X coups</span>{' '}
                pour consulter l&apos;historique complet et les statistiques
                (meilleur coup, zéros, dépassements et joueur pour chaque tour).
              </li>
              <li>
                <Undo2 className="inline w-4 h-4 text-[#1976d2] align-text-bottom mr-1" />
                <span className="font-semibold">Annuler (UNDO)</span> : retire
                le dernier coup d&apos;une équipe tant que la partie est en
                cours.
              </li>
            </ul>
          </section>

          {/* 5. Menu et hors ligne */}
          <section className="rounded-2xl bg-white/90 border border-black/10 p-4 space-y-2">
            <h3 className="flex items-center gap-2 text-[15px] font-bold text-[#1976d2]">
              <Menu className="w-4 h-4 shrink-0" />
              <span>5. Options du menu</span>
            </h3>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <span className="font-semibold">Nouvelle partie</span> : remet
                les scores à zéro en gardant les joueurs et le palmarès.
              </li>
              <li>
                <span className="font-semibold">Nouveau tournoi</span> : remet
                aussi les compteurs de victoires et de parties à zéro.
              </li>
              <li>
                <span className="font-semibold">Reset complet</span> :
                réinitialise toute l&apos;application (équipes, noms, bornes et
                confirmation par défaut à 2 000).
              </li>
              <li>
                <span className="font-semibold">Confirmation du pointage</span>{' '}
                : choisissez le seuil à partir duquel une confirmation est
                demandée (<span className="font-medium">1 000</span>,{' '}
                <span className="font-medium">2 000</span> par défaut,{' '}
                <span className="font-medium">3 000</span> ou{' '}
                <span className="font-medium">Aucun</span>).
              </li>
              <li>
                <span className="font-semibold">Avancement automatique</span> :
                activé par défaut, passe automatiquement la fenêtre de saisie à
                l&apos;équipe suivante. Désactivez cette option pour fermer la
                fenêtre après chaque ajout et cliquer sur{' '}
                <span className="font-semibold">Ajouter points</span>.
              </li>
              <li>
                <BookOpen className="inline w-4 h-4 text-[#1976d2] align-text-bottom mr-1" />
                <span className="font-semibold">Aide-mémoire</span> : regroupe
                les règles officielles et le tableau des points des dés.
              </li>
            </ul>
          </section>

          {/* 6. Installation / Hors ligne */}
          <section className="rounded-2xl bg-[#e8f5e9] border border-[#4caf50]/40 px-4 py-3 flex items-start gap-2.5 text-[#1b5e20]">
            <WifiOff className="w-4 h-4 shrink-0 mt-0.5" />
            <p>
              <span className="font-semibold">Installation et hors ligne</span>{' '}
              : l&apos;application peut être installée sur votre téléphone ou
              ordinateur (via le bouton d&apos;installation ou le menu du
              navigateur) et continue de fonctionner sans connexion Internet.
            </p>
          </section>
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
