'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { Settings, RotateCcw, Check, X, Trophy, Download, Upload } from 'lucide-react';

// Types
interface Player {
  id: string;
  name: string;
  initials: string;
  score: number;
  history: Turn[];
}

interface Turn {
  playerId: string;
  beforeScore: number;
  throws: number[];
  sum: number;
  afterScore: number;
  timestamp: string;
  busted: boolean;
}

interface GameSettings {
  bustRule: 'standard' | 'allow-negative' | 'no-bust';
  doubleOut: boolean;
  autoAdvance: boolean;
  soundEnabled: boolean;
}

interface GameState {
  id: string;
  players: Player[];
  startScore: number;
  activePlayerIndex: number;
  settings: GameSettings;
  createdAt: string;
  history: Turn[];
  winner: Player | null;
}

// Utility functions
const generateId = () => Math.random().toString(36).substr(2, 9);

const getInitials = (name: string) => {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

// Checkout suggestions
const CHECKOUT_ROUTES: { [key: number]: string[] } = {
  170: ['T20-T20-Bull'],
  167: ['T20-T19-Bull'],
  164: ['T20-T18-Bull', 'T19-T19-Bull'],
  161: ['T20-T17-Bull'],
  160: ['T20-T20-D20'],
  158: ['T20-T20-D19'],
  157: ['T20-T19-D20'],
  156: ['T20-T20-D18'],
  155: ['T20-T19-D19'],
  154: ['T20-T18-D20'],
  153: ['T20-T19-D18'],
  152: ['T20-T20-D16'],
  151: ['T20-T17-D20'],
  150: ['T20-T18-D18'],
  149: ['T20-T19-D16'],
  148: ['T20-T20-D14'],
  147: ['T20-T17-D18'],
  146: ['T20-T18-D16'],
  145: ['T20-T19-D14'],
  144: ['T20-T20-D12'],
  143: ['T20-T17-D16'],
  142: ['T20-T14-D20'],
  141: ['T20-T19-D12'],
  140: ['T20-T20-D10'],
  139: ['T20-T13-D20'],
  138: ['T20-T18-D12'],
  137: ['T20-T19-D10'],
  136: ['T20-T20-D8'],
  135: ['T20-T17-D12'],
  134: ['T20-T14-D16'],
  133: ['T20-T19-D8'],
  132: ['T20-T16-D12'],
  131: ['T20-T13-D16'],
  130: ['T20-T18-D8', 'T20-20-Bull'],
  129: ['T19-T16-D12'],
  128: ['T18-T14-D16'],
  127: ['T20-T17-D8'],
  126: ['T19-T19-D6'],
  125: ['T18-T13-D16', '25-T20-D20'],
  124: ['T20-T16-D8'],
  123: ['T19-T16-D9'],
  122: ['T18-T20-D4'],
  121: ['T20-T11-D14'],
  120: ['T20-20-D20'],
  119: ['T19-T12-D13'],
  118: ['T20-18-D20'],
  117: ['T20-17-D20'],
  116: ['T20-16-D20'],
  115: ['T20-15-D20'],
  114: ['T20-14-D20'],
  113: ['T20-13-D20'],
  112: ['T20-12-D20'],
  111: ['T20-11-D20'],
  110: ['T20-10-D20', 'T20-Bull-D20'],
  109: ['T20-9-D20'],
  108: ['T20-16-D16'],
  107: ['T19-10-D20'],
  106: ['T20-10-D18'],
  105: ['T20-13-D16'],
  104: ['T18-10-D20'],
  103: ['T19-10-D18'],
  102: ['T20-10-D16'],
  101: ['T17-10-D20'],
  100: ['T20-D20'],
  98: ['T20-D19'],
  97: ['T19-D20'],
  96: ['T20-D18'],
  95: ['T19-D19'],
  94: ['T18-D20'],
  93: ['T19-D18'],
  92: ['T20-D16'],
  91: ['T17-D20'],
  90: ['T18-D18'],
  89: ['T19-D16'],
  88: ['T16-D20'],
  87: ['T17-D18'],
  86: ['T18-D16'],
  85: ['T15-D20'],
  84: ['T20-D12'],
  83: ['T17-D16'],
  82: ['T14-D20', 'Bull-D16'],
  81: ['T19-D12'],
  80: ['T20-D10'],
  79: ['T19-D11'],
  78: ['T18-D12'],
  77: ['T19-D10'],
  76: ['T20-D8'],
  75: ['T17-D12'],
  74: ['T14-D16'],
  73: ['T19-D8'],
  72: ['T16-D12'],
  71: ['T13-D16'],
  70: ['T18-D8'],
  69: ['T19-D6'],
  68: ['T20-D4'],
  67: ['T17-D8'],
  66: ['T10-D18'],
  65: ['T11-D16'],
  64: ['T16-D8'],
  63: ['T13-D12'],
  62: ['T10-D16'],
  61: ['T15-D8'],
  60: ['20-D20'],
  58: ['18-D20'],
  57: ['17-D20'],
  56: ['T16-D4'],
  55: ['15-D20'],
  54: ['14-D20'],
  53: ['13-D20'],
  52: ['12-D20'],
  51: ['11-D20'],
  50: ['10-D20', 'Bull'],
  49: ['9-D20'],
  48: ['16-D16'],
  47: ['7-D20'],
  46: ['6-D20'],
  45: ['13-D16'],
  44: ['12-D16'],
  43: ['3-D20'],
  42: ['10-D16'],
  41: ['9-D16'],
  40: ['D20'],
  39: ['7-D16'],
  38: ['D19'],
  37: ['5-D16'],
  36: ['D18'],
  35: ['3-D16'],
  34: ['D17'],
  33: ['1-D16'],
  32: ['D16'],
  30: ['D15'],
  28: ['D14'],
  26: ['D13'],
  24: ['D12'],
  22: ['D11'],
  20: ['D10'],
  18: ['D9'],
  16: ['D8'],
  14: ['D7'],
  12: ['D6'],
  10: ['D5'],
  8: ['D4'],
  6: ['D3'],
  4: ['D2'],
  2: ['D1']
};

const getCheckoutSuggestion = (remaining: number, throwsLeft: number): string | null => {
  if (remaining < 2 || remaining > 170) return null;
  
  // For 3 darts, use the standard checkout table
  if (throwsLeft === 3 && CHECKOUT_ROUTES[remaining]) {
    return CHECKOUT_ROUTES[remaining][0];
  }
  
  // For 2 darts remaining
  if (throwsLeft === 2) {
    if (remaining <= 110 && CHECKOUT_ROUTES[remaining]) {
      const route = CHECKOUT_ROUTES[remaining][0];
      // Check if it's a 2-dart finish (no triple in first throw)
      if (!route.startsWith('T20-T') && !route.startsWith('T19-T')) {
        return route;
      }
    }
    // Common 2-dart finishes
    if (remaining <= 40) return `D${remaining / 2}`;
    if (remaining === 50) return 'Bull';
    if (remaining <= 60) return `${remaining - 40}-D20`;
    if (remaining <= 80) return `${remaining - 32}-D16`;
    if (remaining <= 100) return `T${Math.floor((remaining - 40) / 3)}-D20`;
  }
  
  // For 1 dart remaining
  if (throwsLeft === 1) {
    if (remaining === 50) return 'Bull';
    if (remaining % 2 === 0 && remaining <= 40) return `D${remaining / 2}`;
  }
  
  return null;
};

const calculateTurnResult = (
  currentScore: number,
  throws: number[],
  settings: GameSettings
): { newScore: number; busted: boolean; won: boolean } => {
  const sum = throws.reduce((a, b) => a + b, 0);
  const newScore = currentScore - sum;

  if (settings.bustRule === 'no-bust') {
    return { newScore: Math.max(0, newScore), busted: false, won: newScore <= 0 };
  }

  if (settings.bustRule === 'allow-negative') {
    return { newScore, busted: false, won: newScore === 0 };
  }

  // Standard bust rule
  if (newScore < 0) {
    return { newScore: currentScore, busted: true, won: false };
  }

  if (newScore === 0) {
    if (settings.doubleOut) {
      const lastThrow = throws[throws.length - 1];
      // In a real app, we'd track if throw was a double
      // For now, we'll accept any finish
      return { newScore: 0, busted: false, won: true };
    }
    return { newScore: 0, busted: false, won: true };
  }

  return { newScore, busted: false, won: false };
};

// Main App Component
export default function DartsScorer() {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [setupMode, setSetupMode] = useState(true);
  const [playerNames, setPlayerNames] = useState<string[]>(['']);
  const [selectedStartScore, setSelectedStartScore] = useState<number>(501);
  const [customScore, setCustomScore] = useState<string>('');
  const [currentThrows, setCurrentThrows] = useState<string[]>(['', '', '']);
  const [throwModifier, setThrowModifier] = useState<'S' | 'D' | 'T'>('S'); // Single, Double, Triple
  const [currentThrowIndex, setCurrentThrowIndex] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [showWheel, setShowWheel] = useState(false);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [darkMode, setDarkMode] = useState(true);

  // Initialize game
  const startGame = () => {
    const validNames = playerNames.filter(n => n.trim());
    if (validNames.length < 1) return;

    const startScore = selectedStartScore === 0 ? parseInt(customScore) : selectedStartScore;
    
    const players: Player[] = validNames.map(name => ({
      id: generateId(),
      name: name.trim(),
      initials: getInitials(name.trim()),
      score: startScore,
      history: []
    }));

    setGameState({
      id: generateId(),
      players,
      startScore,
      activePlayerIndex: 0,
      settings: {
        bustRule: 'standard',
        doubleOut: false,
        autoAdvance: true,
        soundEnabled: false
      },
      createdAt: new Date().toISOString(),
      history: [],
      winner: null
    });

    setSetupMode(false);
  };

  const spinWheel = () => {
    if (!gameState || isSpinning) return;
    
    setIsSpinning(true);
    const spins = 5 + Math.random() * 3;
    const playerIndex = Math.floor(Math.random() * gameState.players.length);
    const degreesPerPlayer = 360 / gameState.players.length;
    const finalRotation = spins * 360 + playerIndex * degreesPerPlayer;
    
    setWheelRotation(finalRotation);
    
    setTimeout(() => {
      setGameState(prev => prev ? { ...prev, activePlayerIndex: playerIndex } : prev);
      setIsSpinning(false);
      setShowWheel(false);
    }, 3000);
  };

  const submitThrow = (throwIndex: number) => {
    if (!gameState || gameState.winner) return;

    const value = parseInt(currentThrows[throwIndex]);
    if (isNaN(value) || value < 0 || value > 180) {
      alert('Invalid throw value. Must be 0-180.');
      return;
    }

    // Check if turn is complete (3 throws or player finished)
    const allThrows = currentThrows.map((t, i) => i <= throwIndex ? (parseInt(t) || 0) : 0);
    const activePlayer = gameState.players[gameState.activePlayerIndex];
    
    if (throwIndex === 2 || allThrows.some((_, i) => {
      const partialThrows = allThrows.slice(0, i + 1);
      const sum = partialThrows.reduce((a, b) => a + b, 0);
      return activePlayer.score - sum === 0;
    })) {
      submitTurn();
    }
  };

  const enterNumber = (num: number) => {
    if (currentThrowIndex >= 3) return;
    
    let value = num;
    if (throwModifier === 'D') value = num * 2;
    if (throwModifier === 'T') value = num * 3;
    
    // Validate
    if (value > 180 || (num === 25 && throwModifier === 'T')) {
      alert('Invalid combination!');
      return;
    }
    
    const newThrows = [...currentThrows];
    newThrows[currentThrowIndex] = value.toString();
    setCurrentThrows(newThrows);
    setCurrentThrowIndex(currentThrowIndex + 1);
    setThrowModifier('S'); // Reset to single after each throw
  };

  const clearCurrentThrow = () => {
    if (currentThrowIndex > 0) {
      const newThrows = [...currentThrows];
      newThrows[currentThrowIndex - 1] = '';
      setCurrentThrows(newThrows);
      setCurrentThrowIndex(currentThrowIndex - 1);
      setThrowModifier('S');
    }
  };

  const submitTurn = () => {
    if (!gameState || gameState.winner) return;

    const throws = currentThrows.map(t => parseInt(t) || 0);
    const activePlayer = gameState.players[gameState.activePlayerIndex];
    
    const result = calculateTurnResult(activePlayer.score, throws, gameState.settings);
    
    const turn: Turn = {
      playerId: activePlayer.id,
      beforeScore: activePlayer.score,
      throws,
      sum: throws.reduce((a, b) => a + b, 0),
      afterScore: result.newScore,
      timestamp: new Date().toISOString(),
      busted: result.busted
    };

    const updatedPlayers = gameState.players.map(p => 
      p.id === activePlayer.id
        ? { ...p, score: result.newScore, history: [...p.history, turn] }
        : p
    );

    setGameState({
      ...gameState,
      players: updatedPlayers,
      history: [...gameState.history, turn],
      activePlayerIndex: result.won ? gameState.activePlayerIndex : (gameState.activePlayerIndex + 1) % gameState.players.length,
      winner: result.won ? activePlayer : null
    });

    setCurrentThrows(['', '', '']);
    setCurrentThrowIndex(0);
    setThrowModifier('S');

    if (result.busted) {
      setTimeout(() => alert('BUST! Score reverted.'), 100);
    }
  };

  const undoLastTurn = () => {
    if (!gameState || gameState.history.length === 0) return;

    const lastTurn = gameState.history[gameState.history.length - 1];
    const updatedPlayers = gameState.players.map(p => {
      if (p.id === lastTurn.playerId) {
        return {
          ...p,
          score: lastTurn.beforeScore,
          history: p.history.slice(0, -1)
        };
      }
      return p;
    });

    setGameState({
      ...gameState,
      players: updatedPlayers,
      history: gameState.history.slice(0, -1),
      winner: null,
      activePlayerIndex: gameState.players.findIndex(p => p.id === lastTurn.playerId)
    });
    
    setCurrentThrows(['', '', '']);
    setCurrentThrowIndex(0);
    setThrowModifier('S');
  };

  const quickValue = (value: number) => {
    enterNumber(value);
  };

  const resetGame = () => {
    setGameState(null);
    setSetupMode(true);
    setPlayerNames(['']);
    setCurrentThrows(['', '', '']);
    setCurrentThrowIndex(0);
    setThrowModifier('S');
  };

  const exportGame = () => {
    if (!gameState) return;
    const data = JSON.stringify(gameState, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `darts-game-${gameState.id}.json`;
    a.click();
  };

  // Setup Screen
  if (setupMode) {
    return (
      <div className={`min-h-screen ${darkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'} p-4`}>
        <div className="max-w-2xl mx-auto">
          <h1 className="text-4xl font-bold text-center mb-8 mt-8">🎯 Darts Scorer</h1>
          
          <div className="bg-gray-800 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Players (1-10)</h2>
            {playerNames.map((name, i) => (
              <div key={i} className="mb-3">
                <input
                  type="text"
                  value={name}
                  onChange={e => {
                    const updated = [...playerNames];
                    updated[i] = e.target.value;
                    setPlayerNames(updated);
                  }}
                  placeholder={`Player ${i + 1}`}
                  className="w-full px-4 py-2 bg-gray-700 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                />
              </div>
            ))}
            {playerNames.length < 10 && (
              <button
                onClick={() => setPlayerNames([...playerNames, ''])}
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 rounded font-semibold"
              >
                + Add Player
              </button>
            )}
          </div>

          <div className="bg-gray-800 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Starting Score</h2>
            <div className="grid grid-cols-3 gap-3 mb-4">
              {[201, 301, 501].map(score => (
                <button
                  key={score}
                  onClick={() => setSelectedStartScore(score)}
                  className={`py-3 rounded font-semibold ${
                    selectedStartScore === score
                      ? 'bg-blue-600'
                      : 'bg-gray-700 hover:bg-gray-600'
                  }`}
                >
                  {score}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSelectedStartScore(0)}
                className={`px-4 py-2 rounded font-semibold ${
                  selectedStartScore === 0
                    ? 'bg-blue-600'
                    : 'bg-gray-700 hover:bg-gray-600'
                }`}
              >
                Custom
              </button>
              {selectedStartScore === 0 && (
                <input
                  type="number"
                  value={customScore}
                  onChange={e => setCustomScore(e.target.value)}
                  placeholder="50-10000"
                  min="50"
                  max="10000"
                  className="flex-1 px-4 py-2 bg-gray-700 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                />
              )}
            </div>
          </div>

          <button
            onClick={startGame}
            disabled={playerNames.filter(n => n.trim()).length < 1}
            className="w-full py-4 bg-green-600 hover:bg-green-700 disabled:bg-gray-700 disabled:cursor-not-allowed rounded-lg font-bold text-lg"
          >
            Start Game
          </button>
        </div>
      </div>
    );
  }

  if (!gameState) return null;

  const activePlayer = gameState.players[gameState.activePlayerIndex];
  const throwSum = currentThrows.reduce((sum, t) => sum + (parseInt(t) || 0), 0);
  const remainingAfterThrows = activePlayer.score - throwSum;
  const throwsEntered = currentThrows.filter(t => t !== '').length;
  const throwsRemaining = 3 - throwsEntered;
  
  // Get checkout suggestion
  const checkoutSuggestion = getCheckoutSuggestion(
    throwsEntered > 0 ? remainingAfterThrows : activePlayer.score,
    throwsEntered > 0 ? throwsRemaining : 3
  );

  // Winner Modal
  if (gameState.winner) {
    return (
      <div className={`min-h-screen ${darkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'} flex items-center justify-center p-4`}>
        <div className="bg-gray-800 rounded-lg p-8 max-w-md w-full text-center">
          <Trophy className="w-24 h-24 mx-auto mb-4 text-yellow-400" />
          <h1 className="text-4xl font-bold mb-2">🎉 Winner! 🎉</h1>
          <p className="text-2xl mb-6">{gameState.winner.name}</p>
          <div className="space-y-3">
            <button
              onClick={resetGame}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold"
            >
              New Game
            </button>
            <button
              onClick={exportGame}
              className="w-full py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold flex items-center justify-center gap-2"
            >
              <Download className="w-5 h-5" />
              Export Results
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Wheel Modal
  if (showWheel) {
    return (
      <div className={`min-h-screen ${darkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'} flex items-center justify-center p-4`}>
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-8">Spin to Start!</h2>
          <div className="relative w-80 h-80 mx-auto mb-8">
            <div 
              className="w-full h-full rounded-full border-8 border-gray-600 relative overflow-hidden transition-transform duration-3000 ease-out"
              style={{ transform: `rotate(${wheelRotation}deg)` }}
            >
              {gameState.players.map((player, i) => {
                const angle = (360 / gameState.players.length) * i;
                return (
                  <div
                    key={player.id}
                    className="absolute top-0 left-1/2 origin-bottom h-1/2 w-0.5 flex items-start justify-center"
                    style={{
                      transform: `rotate(${angle}deg)`,
                      backgroundColor: `hsl(${angle}, 70%, 60%)`
                    }}
                  >
                    <span className="text-xs font-bold mt-8 -rotate-90 whitespace-nowrap">
                      {player.name}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-red-500" />
          </div>
          <button
            onClick={spinWheel}
            disabled={isSpinning}
            className="px-8 py-4 bg-green-600 hover:bg-green-700 disabled:bg-gray-700 rounded-lg font-bold text-xl"
          >
            {isSpinning ? 'Spinning...' : 'SPIN!'}
          </button>
          {!isSpinning && (
            <button
              onClick={() => setShowWheel(false)}
              className="block mx-auto mt-4 text-gray-400 hover:text-white"
            >
              Skip
            </button>
          )}
        </div>
      </div>
    );
  }

  // Settings Modal
  if (showSettings) {
    return (
      <div className={`min-h-screen ${darkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'} p-4`}>
        <div className="max-w-2xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Settings</h2>
            <button onClick={() => setShowSettings(false)}>
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="bg-gray-800 rounded-lg p-6 mb-4">
            <h3 className="font-semibold mb-3">Bust Rule</h3>
            {(['standard', 'allow-negative', 'no-bust'] as const).map(rule => (
              <label key={rule} className="flex items-center mb-2 cursor-pointer">
                <input
                  type="radio"
                  checked={gameState.settings.bustRule === rule}
                  onChange={() => setGameState({
                    ...gameState,
                    settings: { ...gameState.settings, bustRule: rule }
                  })}
                  className="mr-3"
                />
                <span className="capitalize">{rule.replace('-', ' ')}</span>
              </label>
            ))}
          </div>

          <div className="bg-gray-800 rounded-lg p-6 mb-4">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-semibold">Double Out</span>
              <input
                type="checkbox"
                checked={gameState.settings.doubleOut}
                onChange={e => setGameState({
                  ...gameState,
                  settings: { ...gameState.settings, doubleOut: e.target.checked }
                })}
                className="w-5 h-5"
              />
            </label>
          </div>

          <div className="bg-gray-800 rounded-lg p-6 mb-4">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-semibold">Dark Mode</span>
              <input
                type="checkbox"
                checked={darkMode}
                onChange={e => setDarkMode(e.target.checked)}
                className="w-5 h-5"
              />
            </label>
          </div>

          <button
            onClick={() => setShowSettings(false)}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  // Main Game Screen
  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'} pb-96`}>
      {/* Header */}
      <div className="sticky top-0 bg-gray-800 border-b border-gray-700 p-4 flex justify-between items-center z-10">
        <h1 className="text-xl font-bold">🎯 Darts</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setShowWheel(true)}
            className="p-2 bg-gray-700 hover:bg-gray-600 rounded"
            title="Spin wheel"
          >
            🎡
          </button>
          <button
            onClick={() => setShowSettings(true)}
            className="p-2 bg-gray-700 hover:bg-gray-600 rounded"
          >
            <Settings className="w-5 h-5" />
          </button>
          <button
            onClick={exportGame}
            className="p-2 bg-gray-700 hover:bg-gray-600 rounded"
          >
            <Download className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Scoreboard */}
      <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
        {gameState.players.map((player, i) => (
          <div
            key={player.id}
            className={`p-4 rounded-lg ${
              i === gameState.activePlayerIndex
                ? 'bg-blue-600 ring-4 ring-blue-400'
                : 'bg-gray-800'
            }`}
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center font-bold text-lg">
                {player.initials}
              </div>
              <div className="flex-1">
                <div className="font-semibold">{player.name}</div>
                <div className="text-3xl font-bold">{player.score}</div>
              </div>
            </div>
            {player.history.length > 0 && (
              <div className="text-sm text-gray-300">
                Last: {player.history[player.history.length - 1].sum} pts
                {player.history[player.history.length - 1].busted && ' (BUST)'}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Input Panel - Fixed at bottom */}
      <div className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-3">
            <div className="text-lg font-semibold">{activePlayer.name}'s Turn</div>
            <div className="text-sm text-gray-400">Current: {activePlayer.score} pts</div>
          </div>

          {/* Throw Inputs */}
          <div className="grid grid-cols-3 gap-3 mb-4">
            {[0, 1, 2].map(i => (
              <div key={i} className={`p-3 rounded-lg border-2 ${
                i === currentThrowIndex 
                  ? 'border-blue-500 bg-blue-900/30' 
                  : currentThrows[i] 
                  ? 'border-green-500 bg-green-900/30'
                  : 'border-gray-600 bg-gray-700/30'
              }`}>
                <div className="text-xs text-gray-400 mb-1">Throw {i + 1}</div>
                <div className="text-2xl font-bold text-center">
                  {currentThrows[i] || '-'}
                </div>
              </div>
            ))}
          </div>

          {/* Sum Display */}
          <div className="text-center mb-3">
            <div className="text-xl font-bold">
              Turn Total: {throwSum} pts
              {throwSum > 0 && ` → ${activePlayer.score - throwSum}`}
            </div>
            
            {/* Checkout Suggestion */}
            {checkoutSuggestion && remainingAfterThrows >= 2 && remainingAfterThrows <= 170 && (
              <div className="mt-2 p-3 bg-green-900 border-2 border-green-500 rounded-lg">
                <div className="text-sm text-green-300 font-semibold">
                  🎯 CHECKOUT AVAILABLE
                </div>
                <div className="text-lg font-bold text-white mt-1">
                  {checkoutSuggestion}
                </div>
                <div className="text-xs text-green-200 mt-1">
                  {throwsEntered > 0 
                    ? `${throwsRemaining} dart${throwsRemaining !== 1 ? 's' : ''} remaining for ${remainingAfterThrows}`
                    : `Suggested route for ${activePlayer.score}`
                  }
                </div>
              </div>
            )}
            
            {/* Checkout Warning for impossible finishes */}
            {!checkoutSuggestion && activePlayer.score > 1 && activePlayer.score < 170 && throwsEntered === 0 && (
              activePlayer.score === 169 || activePlayer.score === 168 || 
              activePlayer.score === 166 || activePlayer.score === 165 || 
              activePlayer.score === 163 || activePlayer.score === 162 || 
              activePlayer.score === 159
            ) && (
              <div className="mt-2 p-2 bg-yellow-900 border border-yellow-600 rounded text-sm text-yellow-200">
                ⚠️ No checkout available from {activePlayer.score}
              </div>
            )}
          </div>

          {/* Modifier Buttons (Single, Double, Triple) */}
          <div className="grid grid-cols-3 gap-2 mb-3">
            <button
              onClick={() => setThrowModifier('S')}
              className={`py-3 rounded-lg font-bold text-lg ${
                throwModifier === 'S'
                  ? 'bg-blue-600 ring-2 ring-blue-400'
                  : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              SINGLE
            </button>
            <button
              onClick={() => setThrowModifier('D')}
              className={`py-3 rounded-lg font-bold text-lg ${
                throwModifier === 'D'
                  ? 'bg-green-600 ring-2 ring-green-400'
                  : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              DOUBLE
            </button>
            <button
              onClick={() => setThrowModifier('T')}
              className={`py-3 rounded-lg font-bold text-lg ${
                throwModifier === 'T'
                  ? 'bg-red-600 ring-2 ring-red-400'
                  : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              TRIPLE
            </button>
          </div>

          {/* Number Pad (0-20) */}
          <div className="grid grid-cols-7 gap-1 mb-3">
            {[...Array(21)].map((_, i) => (
              <button
                key={i}
                onClick={() => enterNumber(i)}
                disabled={currentThrowIndex >= 3}
                className="aspect-square bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 disabled:cursor-not-allowed rounded font-bold text-sm flex items-center justify-center"
              >
                {i}
              </button>
            ))}
          </div>

          {/* Bull Buttons */}
          <div className="grid grid-cols-3 gap-2 mb-3">
            <button
              onClick={() => {
                setThrowModifier('S');
                enterNumber(25);
              }}
              disabled={currentThrowIndex >= 3}
              className="py-3 bg-yellow-700 hover:bg-yellow-600 disabled:bg-gray-800 disabled:cursor-not-allowed rounded-lg font-bold text-sm"
            >
              OUTER BULL (25)
            </button>
            <button
              onClick={() => {
                setThrowModifier('D');
                enterNumber(25);
              }}
              disabled={currentThrowIndex >= 3}
              className="py-3 bg-red-700 hover:bg-red-600 disabled:bg-gray-800 disabled:cursor-not-allowed rounded-lg font-bold text-sm"
            >
              BULL (50)
            </button>
            <button
              onClick={clearCurrentThrow}
              disabled={currentThrowIndex === 0}
              className="py-3 bg-orange-700 hover:bg-orange-600 disabled:bg-gray-800 disabled:cursor-not-allowed rounded-lg font-bold flex items-center justify-center gap-2"
            >
              <X className="w-5 h-5" />
              CLEAR
            </button>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={undoLastTurn}
              disabled={gameState.history.length === 0}
              className="py-3 bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 disabled:cursor-not-allowed rounded-lg font-semibold flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-5 h-5" />
              Undo
            </button>
            <button
              onClick={submitTurn}
              className="py-3 bg-green-600 hover:bg-green-700 rounded-lg font-semibold flex items-center justify-center gap-2"
            >
              <Check className="w-5 h-5" />
              Submit Turn
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}