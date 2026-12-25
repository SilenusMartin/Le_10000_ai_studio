import React, {createContext, useCallback, useContext, useMemo, useState} from 'react';

export interface PlayerEntry {
  id: string;
  name: string;
}

export interface ScoreHistoryEntry {
  turnNumber: number;
  points: number;
  totalAfter: number;
  isSubtraction: boolean;
  isOvershoot: boolean;
}

export interface ScoreColumn {
  id: string;
  players: PlayerEntry[];
  history: ScoreHistoryEntry[];
  pointCount: number;
  totalScore: number;
  wins: number;
  matchesPlayed: number;
}

let nextIdCounter = 1;
function createId(prefix: string): string {
  nextIdCounter += 1;
  return `${prefix}_${nextIdCounter}`;
}

function createEmptyColumn(): ScoreColumn {
  return {
    id: createId('col'),
    players: [{id: createId('player'), name: ''}],
    history: [],
    pointCount: 0,
    totalScore: 0,
    wins: 0,
    matchesPlayed: 0,
  };
}

export function formatScore(value: number): string {
  const sign = value < 0 ? '-' : '';
  const absStr = Math.abs(Math.trunc(value)).toString();
  const formatted = absStr.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${sign}${formatted}`;
}

export function getMissingScore(column: ScoreColumn, targetScore: number): number {
  return targetScore - column.totalScore;
}

export interface MissingScoreStyle {
  isHighlighted: boolean;
  containerClass: string;
  dialogBoxClass: string;
  textClass: string;
}

export function getMissingScoreStyle(missingScore: number): MissingScoreStyle {
  if (missingScore > 0 && missingScore <= 1000) {
    return {
      isHighlighted: true,
      containerClass: 'bg-red-600 text-white',
      dialogBoxClass: 'bg-red-600 border-red-700 text-white',
      textClass: 'text-white font-bold',
    };
  }
  if (missingScore >= 1001 && missingScore <= 2000) {
    return {
      isHighlighted: true,
      containerClass: 'bg-yellow-300 text-black',
      dialogBoxClass: 'bg-yellow-300 border-yellow-500 text-black',
      textClass: 'text-black font-bold',
    };
  }
  return {
    isHighlighted: false,
    containerClass: '',
    dialogBoxClass: 'bg-white/80 border-black/15 text-black',
    textClass: 'text-black font-bold',
  };
}

export function hasColumnScoredNonZero(column: ScoreColumn): boolean {
  return column.history.some((entry) => entry.points !== 0);
}

export function getCurrentPlayerIndex(column: ScoreColumn): number {
  if (column.players.length <= 1) return 0;
  return column.history.length % column.players.length;
}

export interface ZoneInfo {
  label: string;
  dialogLabel: string;
  rowClass: string;
  pillClass: string;
  dotClass: string;
}

export function getZoneInfo(
  totalScore: number,
  boundary1: number,
  boundary2: number,
  targetScore: number,
): ZoneInfo {
  if (totalScore === targetScore) {
    return {
      label: `Victoire ! (${formatScore(targetScore)})`,
      dialogLabel: `Victoire ! (${formatScore(targetScore)})`,
      rowClass: 'bg-[#e8f5e9] text-[#1b5e20] font-semibold',
      pillClass: 'bg-[#e8f5e9] text-[#1b5e20] border-[#4caf50]/50',
      dotClass: 'bg-[#2e7d32]',
    };
  }
  if (totalScore >= boundary2) {
    return {
      label: `≥ ${formatScore(boundary2)} · Tous les points comptent`,
      dialogLabel: `≥ ${formatScore(boundary2)} · Tous les points comptent`,
      rowClass: 'bg-[#fffde7] text-[#8d5b00] font-semibold',
      pillClass: 'bg-[#fff9c4] text-[#8d5b00] border-[#ffa000]/50',
      dotClass: 'bg-[#ffa000]',
    };
  }
  if (totalScore >= boundary1) {
    return {
      label: `≥ ${formatScore(boundary1)} · Dés restants disponibles`,
      dialogLabel: `≥ ${formatScore(boundary1)} · Dés restants disponibles`,
      rowClass: 'bg-amber-50 text-[#b45309] font-semibold',
      pillClass: 'bg-amber-50 text-[#b45309] border-[#ffa000]/50',
      dotClass: 'bg-[#ffa000]',
    };
  }
  if (totalScore === 0) {
    return {
      label: 'Départ : 1 000 minimum',
      dialogLabel: 'Départ : 1 000 minimum nécessaire',
      rowClass: 'bg-gray-50 text-gray-600',
      pillClass: 'bg-amber-50 text-amber-800 border-amber-300/70',
      dotClass: 'bg-amber-500',
    };
  }
  return {
    label: `Jeu normal (< ${formatScore(boundary1)})`,
    dialogLabel: `Jeu normal (< ${formatScore(boundary1)})`,
    rowClass: 'bg-gray-50 text-gray-700',
    pillClass: 'bg-white/80 text-[#49454f] border-black/10',
    dotClass: 'bg-gray-400',
  };
}

function computeDynamicBounds(columns: ScoreColumn[]): {
  targetScore: number;
  boundary1: number;
  boundary2: number;
} {
  const moreThanOne = columns.some((c) => c.players.length > 1);
  if (moreThanOne) {
    return {targetScore: 20000, boundary1: 6000, boundary2: 18000};
  }
  return {targetScore: 10000, boundary1: 3000, boundary2: 9000};
}

export interface AddPointsResult {
  added: boolean;
  gameOver: boolean;
}

export interface AddPointsOptions {
  bypassOpeningMinimum?: boolean;
}

interface GameContextValue {
  targetScore: number;
  boundary1: number;
  boundary2: number;
  confirmationThreshold: number | null;
  autoAdvanceDialog: boolean;
  columns: ScoreColumn[];
  nextTurnColumnIndex: number | null;
  winningColumnIndex: number | null;
  isGameOver: boolean;
  hasGameStarted: boolean;
  areAllPlayersSet: boolean;
  areSameNumberOfPlayers: boolean;
  isBoundsOrderCorrect: boolean;
  canStartGame: boolean;
  newlyAddedPlayerId: string | null;
  clearNewlyAddedPlayerId: () => void;
  resetGame: () => void;
  newTournament: () => void;
  resetApp: () => void;
  updateTargetScore: (val: number) => void;
  updateBoundary1: (val: number) => void;
  updateBoundary2: (val: number) => void;
  updateConfirmationThreshold: (val: number | null) => void;
  updateAutoAdvanceDialog: (val: boolean) => void;
  addColumn: () => void;
  removeColumn: (index: number) => void;
  addPlayer: (columnIndex: number) => void;
  removePlayer: (columnIndex: number, playerIndex: number) => void;
  updatePlayerName: (columnIndex: number, playerIndex: number, newName: string) => void;
  addPoints: (
    columnIndex: number,
    points: number,
    options?: AddPointsOptions,
  ) => AddPointsResult;
  undoLastPoint: (columnIndex: number) => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameStateProvider({children}: {children: React.ReactNode}) {
  const [targetScore, setTargetScore] = useState<number>(10000);
  const [boundary1, setBoundary1] = useState<number>(3000);
  const [boundary2, setBoundary2] = useState<number>(9000);
  const [confirmationThreshold, setConfirmationThreshold] = useState<
    number | null
  >(2000);
  const [autoAdvanceDialog, setAutoAdvanceDialog] = useState<boolean>(true);
  const [columns, setColumns] = useState<ScoreColumn[]>(() => [
    createEmptyColumn(),
    createEmptyColumn(),
  ]);
  const [nextTurnColumnIndex, setNextTurnColumnIndex] = useState<number | null>(
    null,
  );
  const [newlyAddedPlayerId, setNewlyAddedPlayerId] = useState<string | null>(null);

  const winningColumnIndex = useMemo(() => {
    const idx = columns.findIndex((c) => c.totalScore === targetScore);
    return idx >= 0 ? idx : null;
  }, [columns, targetScore]);

  const isGameOver = winningColumnIndex !== null;

  const hasGameStarted = useMemo(
    () => columns.some((c) => c.history.length > 0),
    [columns],
  );

  const areAllPlayersSet = useMemo(
    () =>
      columns.every(
        (c) =>
          c.players.length > 0 && c.players.every((p) => p.name.trim().length > 0),
      ),
    [columns],
  );

  const areSameNumberOfPlayers = useMemo(() => {
    if (columns.length === 0) return true;
    const count = columns[0].players.length;
    return columns.every((c) => c.players.length === count);
  }, [columns]);

  const isBoundsOrderCorrect = useMemo(
    () => targetScore > boundary2 && boundary2 > boundary1,
    [targetScore, boundary1, boundary2],
  );

  const canStartGame = useMemo(
    () => areAllPlayersSet && areSameNumberOfPlayers && isBoundsOrderCorrect,
    [areAllPlayersSet, areSameNumberOfPlayers, isBoundsOrderCorrect],
  );

  const clearNewlyAddedPlayerId = useCallback(() => {
    setNewlyAddedPlayerId(null);
  }, []);

  const applyBoundsFromColumns = useCallback((nextColumns: ScoreColumn[]) => {
    const bounds = computeDynamicBounds(nextColumns);
    setTargetScore(bounds.targetScore);
    setBoundary1(bounds.boundary1);
    setBoundary2(bounds.boundary2);
  }, []);

  const resetGame = useCallback(() => {
    setColumns((prev) =>
      prev.map((col) => ({
        ...col,
        history: [],
        pointCount: 0,
        totalScore: 0,
      })),
    );
    setNextTurnColumnIndex(null);
  }, []);

  const newTournament = useCallback(() => {
    setColumns((prev) =>
      prev.map((col) => ({
        ...col,
        wins: 0,
        matchesPlayed: 0,
        history: [],
        pointCount: 0,
        totalScore: 0,
      })),
    );
    setNextTurnColumnIndex(null);
  }, []);

  const resetApp = useCallback(() => {
    const freshColumns = [createEmptyColumn(), createEmptyColumn()];
    setColumns(freshColumns);
    applyBoundsFromColumns(freshColumns);
    setConfirmationThreshold(2000);
    setAutoAdvanceDialog(true);
    setNextTurnColumnIndex(null);
  }, [applyBoundsFromColumns]);

  const updateTargetScore = useCallback((val: number) => {
    setTargetScore(val);
  }, []);

  const updateBoundary1 = useCallback((val: number) => {
    setBoundary1(val);
  }, []);

  const updateBoundary2 = useCallback((val: number) => {
    setBoundary2(val);
  }, []);

  const updateConfirmationThreshold = useCallback((val: number | null) => {
    setConfirmationThreshold(val);
  }, []);

  const updateAutoAdvanceDialog = useCallback((val: boolean) => {
    setAutoAdvanceDialog(val);
  }, []);

  const addColumn = useCallback(() => {
    setColumns((prev) => {
      const next = [...prev, createEmptyColumn()];
      applyBoundsFromColumns(next);
      return next;
    });
  }, [applyBoundsFromColumns]);

  const removeColumn = useCallback(
    (index: number) => {
      setColumns((prev) => {
        if (index >= 2 && index < prev.length) {
          const next = prev.filter((_, idx) => idx !== index);
          applyBoundsFromColumns(next);
          setNextTurnColumnIndex((curr) =>
            curr === null ? null : curr >= next.length ? 0 : curr,
          );
          return next;
        }
        return prev;
      });
    },
    [applyBoundsFromColumns],
  );

  const addPlayer = useCallback(
    (columnIndex: number) => {
      const playerId = createId('player');
      setNewlyAddedPlayerId(playerId);
      setColumns((prev) => {
        if (columnIndex < 0 || columnIndex >= prev.length) return prev;
        const next = prev.map((col, idx) =>
          idx === columnIndex
            ? {...col, players: [...col.players, {id: playerId, name: ''}]}
            : col,
        );
        applyBoundsFromColumns(next);
        return next;
      });
    },
    [applyBoundsFromColumns],
  );

  const removePlayer = useCallback(
    (columnIndex: number, playerIndex: number) => {
      setColumns((prev) => {
        if (columnIndex < 0 || columnIndex >= prev.length) return prev;
        const targetCol = prev[columnIndex];
        if (playerIndex <= 0 || playerIndex >= targetCol.players.length) return prev;
        const next = prev.map((col, idx) =>
          idx === columnIndex
            ? {...col, players: col.players.filter((_, pIdx) => pIdx !== playerIndex)}
            : col,
        );
        applyBoundsFromColumns(next);
        return next;
      });
    },
    [applyBoundsFromColumns],
  );

  const updatePlayerName = useCallback(
    (columnIndex: number, playerIndex: number, newName: string) => {
      setColumns((prev) => {
        if (columnIndex < 0 || columnIndex >= prev.length) return prev;
        const targetCol = prev[columnIndex];
        if (playerIndex < 0 || playerIndex >= targetCol.players.length) return prev;
        return prev.map((col, idx) =>
          idx === columnIndex
            ? {
                ...col,
                players: col.players.map((p, pIdx) =>
                  pIdx === playerIndex ? {...p, name: newName} : p,
                ),
              }
            : col,
        );
      });
    },
    [],
  );

  const addPoints = useCallback(
    (
      columnIndex: number,
      points: number,
      options?: AddPointsOptions,
    ): AddPointsResult => {
      if (isGameOver) {
        return {added: false, gameOver: true};
      }
      const targetCol = columns[columnIndex];
      if (!targetCol) {
        return {added: false, gameOver: false};
      }
      if (
        !options?.bypassOpeningMinimum &&
        !hasColumnScoredNonZero(targetCol) &&
        points !== 0 &&
        points < 1000
      ) {
        return {added: false, gameOver: false};
      }

      const isOvershoot = targetCol.totalScore + points > targetScore;
      const nextTotalScore = isOvershoot
        ? targetCol.totalScore - points
        : targetCol.totalScore + points;
      const didWin = nextTotalScore === targetScore;

      setColumns((prev) => {
        if (prev.some((c) => c.totalScore === targetScore)) return prev;
        if (columnIndex < 0 || columnIndex >= prev.length) return prev;

        let winIdx: number | null = null;

        const updated = prev.map((col, idx) => {
          if (idx !== columnIndex) return col;
          const overshoot = col.totalScore + points > targetScore;
          const computedTotal = overshoot
            ? col.totalScore - points
            : col.totalScore + points;
          const delta = computedTotal - col.totalScore;
          const isSubtraction = delta < 0;

          if (computedTotal === targetScore) {
            winIdx = idx;
          }

          const nextHistory: ScoreHistoryEntry[] = [
            ...col.history,
            {
              turnNumber: col.history.length + 1,
              points: isSubtraction ? -Math.abs(delta) : delta,
              totalAfter: computedTotal,
              isSubtraction,
              isOvershoot: overshoot,
            },
          ];

          return {
            ...col,
            history: nextHistory,
            pointCount: nextHistory.length,
            totalScore: computedTotal,
          };
        });

        if (winIdx !== null) {
          return updated.map((col, idx) => ({
            ...col,
            matchesPlayed: col.matchesPlayed + 1,
            wins: idx === winIdx ? col.wins + 1 : col.wins,
          }));
        }

        return updated;
      });

      if (!didWin && columns.length > 0) {
        setNextTurnColumnIndex((columnIndex + 1) % columns.length);
      }

      return {added: true, gameOver: didWin};
    },
    [columns, isGameOver, targetScore],
  );

  const undoLastPoint = useCallback(
    (columnIndex: number) => {
      if (columnIndex < 0 || columnIndex >= columns.length) return;
      const targetCol = columns[columnIndex];
      if (targetCol.history.length === 0) {
        return;
      }

      const updated = columns.map((col, idx) => {
        if (idx !== columnIndex) return col;
        const nextHistory = col.history.slice(0, -1);
        const restoredTotal =
          nextHistory.length > 0
            ? nextHistory[nextHistory.length - 1].totalAfter
            : 0;

        return {
          ...col,
          history: nextHistory,
          totalScore: restoredTotal,
          pointCount: nextHistory.length,
        };
      });

      setColumns(updated);
      const anyHistoryRemaining = updated.some((c) => c.history.length > 0);
      setNextTurnColumnIndex(anyHistoryRemaining ? columnIndex : null);
    },
    [columns],
  );

  const value = useMemo<GameContextValue>(
    () => ({
      targetScore,
      boundary1,
      boundary2,
      confirmationThreshold,
      autoAdvanceDialog,
      columns,
      nextTurnColumnIndex,
      winningColumnIndex,
      isGameOver,
      hasGameStarted,
      areAllPlayersSet,
      areSameNumberOfPlayers,
      isBoundsOrderCorrect,
      canStartGame,
      newlyAddedPlayerId,
      clearNewlyAddedPlayerId,
      resetGame,
      newTournament,
      resetApp,
      updateTargetScore,
      updateBoundary1,
      updateBoundary2,
      updateConfirmationThreshold,
      updateAutoAdvanceDialog,
      addColumn,
      removeColumn,
      addPlayer,
      removePlayer,
      updatePlayerName,
      addPoints,
      undoLastPoint,
    }),
    [
      targetScore,
      boundary1,
      boundary2,
      confirmationThreshold,
      autoAdvanceDialog,
      columns,
      nextTurnColumnIndex,
      winningColumnIndex,
      isGameOver,
      hasGameStarted,
      areAllPlayersSet,
      areSameNumberOfPlayers,
      isBoundsOrderCorrect,
      canStartGame,
      newlyAddedPlayerId,
      clearNewlyAddedPlayerId,
      resetGame,
      newTournament,
      resetApp,
      updateTargetScore,
      updateBoundary1,
      updateBoundary2,
      updateConfirmationThreshold,
      updateAutoAdvanceDialog,
      addColumn,
      removeColumn,
      addPlayer,
      removePlayer,
      updatePlayerName,
      addPoints,
      undoLastPoint,
    ],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGameState(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error('useGameState must be used within GameStateProvider');
  }
  return ctx;
}
