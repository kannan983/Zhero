'use client';

import React, { useEffect, useState } from 'react';

interface ConfettiPiece {
  id: string;
  left: number;
  delay: number;
  duration: number;
  color: string;
}

interface ConfettiProps {
  isActive: boolean;
  color?: string;
  pieceCount?: number;
}

const CONFETTI_COLORS = [
  '#FFD700', // Gold
  '#FF6B6B', // Red
  '#4ECDC4', // Teal
  '#45B7D1', // Blue
  '#FFA07A', // Salmon
  '#98D8C8', // Mint
];

export function Confetti({ isActive, color, pieceCount = 30 }: ConfettiProps) {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    if (!isActive) {
      setPieces([]);
      return;
    }

    // Generate confetti pieces
    const newPieces: ConfettiPiece[] = Array.from({ length: pieceCount }, (_, i) => ({
      id: `confetti-${i}-${Date.now()}`,
      left: Math.random() * 100,
      delay: Math.random() * 0.1,
      duration: 2 + Math.random() * 1,
      color: color || CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    }));

    setPieces(newPieces);

    // Clear pieces after animation completes
    const timer = setTimeout(() => {
      setPieces([]);
    }, 3000);

    return () => clearTimeout(timer);
  }, [isActive, pieceCount, color]);

  if (pieces.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      <style>{`
        @keyframes confetti-fall {
          to {
            transform: translateY(100vh) rotateZ(720deg);
            opacity: 0;
          }
        }

        .confetti-piece {
          animation: confetti-fall linear forwards;
          will-change: transform, opacity;
        }
      `}</style>

      {pieces.map((piece) => (
        <div
          key={piece.id}
          className="confetti-piece fixed w-2 h-2 rounded-full"
          style={{
            left: `${piece.left}%`,
            top: '-10px',
            backgroundColor: piece.color,
            animation: `confetti-fall ${piece.duration}s linear ${piece.delay}s forwards`,
            opacity: 1,
          }}
        />
      ))}
    </div>
  );
}
