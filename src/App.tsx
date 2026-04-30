/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Trophy, Disc } from 'lucide-react';

const TRACKS = [
  { id: 1, title: 'SYNTH_WAVE_ALPHA // AI_GEN', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 2, title: 'NEON_GRID_BETA // AI_GEN', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 3, title: 'CYBER_CORE_GAMMA // AI_GEN', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
];

function MusicPlayer() {
  const [currentTrackIdx, setCurrentTrackIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio(TRACKS[currentTrackIdx].url);
      audioRef.current.loop = false;
      audioRef.current.addEventListener('ended', handleNext);
    } else {
      audioRef.current.src = TRACKS[currentTrackIdx].url;
    }

    if (isPlaying) {
      audioRef.current.play().catch(e => console.error("Audio playback failed:", e));
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.removeEventListener('ended', handleNext);
        audioRef.current.pause();
      }
    };
  }, [currentTrackIdx]);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => {
            console.error(e);
            setIsPlaying(false);
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  const handleNext = () => {
    setCurrentTrackIdx((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setCurrentTrackIdx((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const togglePlay = () => setIsPlaying(!isPlaying);

  const currentTrack = TRACKS[currentTrackIdx];

  return (
    <div className="bg-neutral-900/80 backdrop-blur-xl border border-pink-500/50 rounded-2xl p-6 w-full max-w-sm neon-box-pink flex flex-col items-center shadow-2xl relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-pink-500/5 to-transparent pointer-events-none" />
      <div className={`w-20 h-20 rounded-full border-2 border-pink-500 flex items-center justify-center mb-6 relative ${isPlaying ? 'animate-[spin_4s_linear_infinite]' : ''}`}>
        <div className="absolute inset-0 rounded-full bg-pink-500/20 blur-md"></div>
        <Disc className="w-10 h-10 text-pink-400 relative z-10" />
      </div>
      <div className="font-mono text-[10px] text-pink-400 mb-2 tracking-[0.2em] uppercase bg-pink-500/10 px-3 py-1 rounded-full border border-pink-500/20">Now Playing</div>
      <div className="font-mono text-sm text-white text-center mb-8 h-10 flex items-center justify-center tracking-wide">
        {currentTrack.title}
      </div>
      
      <div className="flex items-center space-x-8">
        <button onClick={handlePrev} className="text-neutral-400 hover:text-pink-400 hover:neon-text-pink transition-all">
          <SkipBack className="w-6 h-6" />
        </button>
        <button onClick={togglePlay} className="w-14 h-14 rounded-full bg-pink-500/10 border-2 border-pink-500 flex items-center justify-center text-pink-400 hover:bg-pink-500/20 hover:neon-box-pink hover:scale-105 transition-all">
          {isPlaying ? <Pause className="w-6 h-6" fill="currentColor" /> : <Play className="w-6 h-6 ml-1" fill="currentColor" />}
        </button>
        <button onClick={handleNext} className="text-neutral-400 hover:text-pink-400 hover:neon-text-pink transition-all">
          <SkipForward className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}

const GRID_SIZE = 20;
const CELL_SIZE = 20; // in pixels
const CANVAS_SIZE = GRID_SIZE * CELL_SIZE;

type Point = { x: number; y: number };

function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [difficulty, setDifficulty] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM');
  
  // Ref for game state to use inside requestAnimationFrame without dependency issues
  const stateRef = useRef({
    snake: [{ x: 10, y: 10 }],
    direction: { x: 0, y: -1 },
    nextDirection: { x: 0, y: -1 },
    food: { x: 5, y: 5 },
    lastUpdate: 0,
    speed: 150, // ms per tick
    score: 0,
    gameOver: false,
    paused: false,
    started: false,
    difficultyLevel: 'MEDIUM' as 'LOW' | 'MEDIUM' | 'HIGH',
  });

  const handleSpeedChange = (level: 'LOW' | 'MEDIUM' | 'HIGH') => {
    if (hasStarted && !gameOver) return;
    setDifficulty(level);
    stateRef.current.difficultyLevel = level;
  };

  const resetGame = () => {
    const baseSpeed = stateRef.current.difficultyLevel === 'LOW' ? 200 : stateRef.current.difficultyLevel === 'MEDIUM' ? 120 : 70;
    stateRef.current = {
      ...stateRef.current,
      snake: [{ x: 10, y: 10 }],
      direction: { x: 0, y: -1 },
      nextDirection: { x: 0, y: -1 },
      food: spawnFood([{ x: 10, y: 10 }]),
      score: 0,
      speed: baseSpeed,
      gameOver: false,
      paused: false,
      started: true,
      lastUpdate: performance.now(),
    };
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    setHasStarted(true);
  };

  const spawnFood = (snake: Point[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      if (!snake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent scrolling when playing
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        // Only prevent default if the game is active, so spacebar can scroll if not playing
        // But preventing it always is safer for arrow keys
        e.preventDefault();
      }

      const { direction, started, gameOver } = stateRef.current;

      if (!started || gameOver) {
        if (e.key === ' ' || e.key === 'Enter') {
          resetGame();
        }
        return;
      }

      if (e.key === ' ' || e.key === 'Escape') {
          setIsPaused(p => !p);
          stateRef.current.paused = !stateRef.current.paused;
          return;
      }

      // Prevent reverse direction
      if (e.key === 'ArrowUp' && direction.y === 0) stateRef.current.nextDirection = { x: 0, y: -1 };
      if (e.key === 'ArrowDown' && direction.y === 0) stateRef.current.nextDirection = { x: 0, y: 1 };
      if (e.key === 'ArrowLeft' && direction.x === 0) stateRef.current.nextDirection = { x: -1, y: 0 };
      if (e.key === 'ArrowRight' && direction.x === 0) stateRef.current.nextDirection = { x: 1, y: 0 };
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;

    const gameLoop = (timestamp: number) => {
      if (!stateRef.current.started) {
        draw(ctx);
        animationId = requestAnimationFrame(gameLoop);
        return;
      }

      if (stateRef.current.paused || stateRef.current.gameOver) {
        draw(ctx);
        animationId = requestAnimationFrame(gameLoop);
        return;
      }

      if (timestamp - stateRef.current.lastUpdate > stateRef.current.speed) {
        update();
        stateRef.current.lastUpdate = timestamp;
      }
      
      draw(ctx);
      animationId = requestAnimationFrame(gameLoop);
    };

    const update = () => {
      const state = stateRef.current;
      state.direction = state.nextDirection;

      const head = state.snake[0];
      const newHead = {
        x: head.x + state.direction.x,
        y: head.y + state.direction.y,
      };

      // Wrap-around logic (optional, but requested simple: wall collision is standard snake)
      if (
        newHead.x < 0 || newHead.x >= GRID_SIZE ||
        newHead.y < 0 || newHead.y >= GRID_SIZE ||
        state.snake.some(segment => segment.x === newHead.x && segment.y === newHead.y)
      ) {
        state.gameOver = true;
        setGameOver(true);
        return;
      }

      state.snake.unshift(newHead);

      if (newHead.x === state.food.x && newHead.y === state.food.y) {
        state.score += 10;
        setScore(state.score);
        const minSpeed = state.difficultyLevel === 'LOW' ? 120 : state.difficultyLevel === 'MEDIUM' ? 80 : 40;
        state.speed = Math.max(minSpeed, state.speed - (state.difficultyLevel === 'HIGH' ? 2 : 4)); // accelerate
        state.food = spawnFood(state.snake);
      } else {
        state.snake.pop(); 
      }
    };

    const draw = (ctx: CanvasRenderingContext2D) => {
      const state = stateRef.current;

      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

      // Draw subtle grid
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 1;
      for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL_SIZE, 0);
        ctx.lineTo(i * CELL_SIZE, CANVAS_SIZE);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * CELL_SIZE);
        ctx.lineTo(CANVAS_SIZE, i * CELL_SIZE);
        ctx.stroke();
      }

      if (!state.started) {
        ctx.fillStyle = '#00ff00';
        ctx.font = 'bold 20px "JetBrains Mono"';
        ctx.textAlign = 'center';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#00ff00';
        ctx.fillText('PRESS SPACE TO START', CANVAS_SIZE / 2, CANVAS_SIZE / 2);
        ctx.shadowBlur = 0;
        return;
      }

      // Draw food (Neon Pink)
      ctx.fillStyle = '#ff00ff';
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#ff00ff';
      ctx.fillRect(state.food.x * CELL_SIZE + 2, state.food.y * CELL_SIZE + 2, CELL_SIZE - 4, CELL_SIZE - 4);
      ctx.shadowBlur = 0;

      // Draw snake (Neon Green)
      state.snake.forEach((segment, index) => {
        if (index === 0) {
          ctx.fillStyle = '#00ff00';
          ctx.shadowBlur = 10;
          ctx.shadowColor = '#00ff00';
        } else {
          ctx.fillStyle = '#00cc00';
          ctx.shadowBlur = 4;
          ctx.shadowColor = '#00aa00';
        }
        ctx.fillRect(segment.x * CELL_SIZE + 1, segment.y * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2);
        ctx.shadowBlur = 0;
      });

      // Overlays
      if (state.gameOver) {
        ctx.fillStyle = 'rgba(5, 5, 5, 0.8)';
        ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
        
        ctx.fillStyle = '#ff00ff';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#ff00ff';
        ctx.font = 'bold 36px "JetBrains Mono"';
        ctx.textAlign = 'center';
        ctx.fillText('CRASHED', CANVAS_SIZE / 2, CANVAS_SIZE / 2 - 20);
        
        ctx.fillStyle = '#fff';
        ctx.shadowBlur = 0;
        ctx.font = '16px "JetBrains Mono"';
        ctx.fillText(`FINAL SCORE: ${state.score}`, CANVAS_SIZE / 2, CANVAS_SIZE / 2 + 20);
        
        ctx.fillStyle = '#00ff00';
        ctx.font = '14px "JetBrains Mono"';
        ctx.fillText('PRESS SPACE TO REBOOT', CANVAS_SIZE / 2, CANVAS_SIZE / 2 + 60);
      } else if (state.paused) {
        ctx.fillStyle = 'rgba(5, 5, 5, 0.6)';
        ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
        
        ctx.fillStyle = '#00ffff';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#00ffff';
        ctx.font = 'bold 36px "JetBrains Mono"';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', CANVAS_SIZE / 2, CANVAS_SIZE / 2);
        ctx.shadowBlur = 0;
      }
    };

    animationId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animationId);
  }, []);

  return (
    <div className="flex flex-col items-center">
      <div className="w-full flex flex-col mb-4 font-mono gap-4">
        <div className="w-full flex justify-between items-end px-2">
          <div className="flex items-center text-green-400 bg-neutral-900/50 px-4 py-2 border border-green-500/20 rounded-lg">
            <Trophy className="w-5 h-5 mr-3" />
            <span className="text-2xl font-bold neon-text-green min-w-[3ch] text-center">{score}</span>
          </div>
          <div className="text-[10px] text-green-500/70 uppercase tracking-widest border border-green-500/20 px-3 py-1 rounded-full bg-green-500/5">
            {hasStarted && !gameOver ? (isPaused ? 'STATE: SUSPENDED' : 'STATE: ACTIVE') : 'STATE: IDLE'}
          </div>
        </div>

        {/* Speed Controls */}
        <div className="flex justify-center px-2">
          <div className="flex space-x-1 border border-green-500/20 bg-neutral-900/60 p-1 rounded-lg backdrop-blur-sm">
            {(['LOW', 'MEDIUM', 'HIGH'] as const).map((level) => (
              <button
                key={level}
                disabled={hasStarted && !gameOver}
                onClick={() => handleSpeedChange(level)}
                className={`px-4 py-1.5 text-[10px] tracking-widest rounded-md transition-all duration-300 font-bold ${
                  difficulty === level
                    ? 'bg-green-500/20 text-green-400 border border-green-500/50 neon-text-green shadow-[0_0_10px_rgba(0,255,0,0.2)]'
                    : 'text-neutral-500 hover:text-green-400 hover:bg-green-500/10 border border-transparent disabled:opacity-30 disabled:hover:text-neutral-500 disabled:hover:bg-transparent'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      </div>
      
      <div className="p-3 border-[3px] border-green-500/40 rounded-xl bg-neutral-900 neon-box-green relative backdrop-blur-sm">
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          className="rounded-md shadow-inner bg-black"
          style={{ width: '100%', height: 'auto', maxWidth: `${CANVAS_SIZE}px`, imageRendering: 'pixelated' }}
        />
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs font-mono text-neutral-500 text-center">
        <span className="flex items-center"><strong className="text-neutral-300 bg-neutral-800 px-2 py-1 rounded mx-1">ARROWS</strong> move</span>
        <span className="flex items-center"><strong className="text-neutral-300 bg-neutral-800 px-2 py-1 rounded mx-1">SPACE</strong> start / pause</span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <div className="min-h-screen flex flex-col pt-12 pb-12 items-center bg-[#050505] selection:bg-pink-500/30 overflow-hidden relative">
      {/* Immersive Dark Neon Atmospheric Gradients */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-pink-600/10 rounded-full blur-[120px] pointer-events-none transform translate-x-1/3 -translate-y-1/3" />
      <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-green-600/10 rounded-full blur-[120px] pointer-events-none transform -translate-x-1/3 translate-y-1/3" />
      <div className="absolute top-1/2 left-1/2 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-[100px] pointer-events-none transform -translate-x-1/2 -translate-y-1/2" />

      <header className="mb-14 relative z-10 text-center">
        <h1 className="text-5xl md:text-6xl font-mono font-bold tracking-tighter mb-3">
          <span className="neon-text-green mr-5 inline-block">NEON</span>
          <span className="text-white border-b-4 border-pink-500 pb-1">SNAKE</span>
        </h1>
        <p className="font-mono text-[11px] text-blue-400 tracking-[0.3em] uppercase opacity-80 mt-4 bg-blue-500/10 inline-block px-4 py-1.5 rounded-full border border-blue-500/20 shadow-[0_0_10px_rgba(0,150,255,0.1)]">
          Synthetic Beats & Core Gameplay
        </p>
      </header>
      
      <main className="w-full max-w-5xl px-4 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
        
        {/* Left Column - Music Player */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end xl:pr-8">
          <MusicPlayer />
        </div>

        {/* Center/Right Column - Snake Game */}
        <div className="lg:col-span-7 flex justify-center lg:justify-start xl:pl-4">
          <SnakeGame />
        </div>

      </main>
      
      <footer className="mt-16 text-center text-[10px] font-mono text-neutral-600 w-full relative z-10 tracking-[0.2em]">
        <p>TERMINAL_READY // SYS_VER_1.0</p>
      </footer>
    </div>
  );
}
