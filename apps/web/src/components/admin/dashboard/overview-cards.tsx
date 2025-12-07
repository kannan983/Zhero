'use client';

import React from 'react';

interface MetricCard {
  label: string;
  value: number | string;
  change?: {
    value: number;
    isPositive: boolean;
  };
  icon: string;
  color: 'blue' | 'green' | 'purple' | 'red';
}

interface OverviewCardsProps {
  cards: MetricCard[];
}

const COLOR_CLASSES = {
  blue: 'bg-blue-50 border-blue-200',
  green: 'bg-green-50 border-green-200',
  purple: 'bg-purple-50 border-purple-200',
  red: 'bg-red-50 border-red-200',
};

const ICON_CLASSES = {
  blue: 'text-blue-600',
  green: 'text-green-600',
  purple: 'text-purple-600',
  red: 'text-red-600',
};

/**
 * Metric cards for dashboard overview
 */
export function OverviewCards({ cards }: OverviewCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, i) => (
        <div key={i} className={`${COLOR_CLASSES[card.color]} border rounded-lg p-6`}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium">{card.label}</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">{card.value}</p>
              {card.change && (
                <p
                  className={`text-sm mt-2 ${
                    card.change.isPositive ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {card.change.isPositive ? '↑' : '↓'} {card.change.value}%
                </p>
              )}
            </div>
            <div className={`${ICON_CLASSES[card.color]} text-4xl`}>{card.icon}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
