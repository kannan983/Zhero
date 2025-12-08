'use client';

import React, { useState, useMemo } from 'react';

interface DateTimePickerProps {
  value: Date;
  onChange: (date: Date) => void;
  minDate?: Date;
  label?: string;
}

const QUICK_OPTIONS = [
  { label: 'Tomorrow', days: 1, icon: '🌅' },
  { label: 'This Weekend', days: 'weekend' as const, icon: '🌴' },
  { label: 'Next Week', days: 7, icon: '📅' },
  { label: '2 Weeks', days: 14, icon: '🗓️' },
  { label: '1 Month', days: 30, icon: '📆' },
];

const POPULAR_TIMES = [
  { label: 'Morning', hour: 9, minute: 0, icon: '🌅' },
  { label: 'Noon', hour: 12, minute: 0, icon: '☀️' },
  { label: 'Evening', hour: 18, minute: 0, icon: '🌆' },
  { label: 'Night', hour: 21, minute: 0, icon: '🌙' },
];

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getNextWeekend(): Date {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const daysUntilSaturday = (6 - dayOfWeek + 7) % 7 || 7;
  const saturday = new Date(today);
  saturday.setDate(today.getDate() + daysUntilSaturday);
  saturday.setHours(12, 0, 0, 0);
  return saturday;
}

export function DateTimePicker({ value, onChange, minDate, label }: DateTimePickerProps) {
  const [showCalendar, setShowCalendar] = useState(false);
  const [viewMonth, setViewMonth] = useState(value.getMonth());
  const [viewYear, setViewYear] = useState(value.getFullYear());

  const selectedDate = useMemo(() => ({
    year: value.getFullYear(),
    month: value.getMonth(),
    day: value.getDate(),
    hour: value.getHours(),
    minute: value.getMinutes(),
  }), [value]);

  const handleQuickSelect = (option: typeof QUICK_OPTIONS[0]) => {
    const newDate = new Date();
    if (option.days === 'weekend') {
      const weekend = getNextWeekend();
      weekend.setHours(selectedDate.hour, selectedDate.minute, 0, 0);
      onChange(weekend);
    } else {
      newDate.setDate(newDate.getDate() + option.days);
      newDate.setHours(selectedDate.hour, selectedDate.minute, 0, 0);
      onChange(newDate);
    }
    setShowCalendar(false);
  };

  const handleTimeSelect = (time: typeof POPULAR_TIMES[0]) => {
    const newDate = new Date(value);
    newDate.setHours(time.hour, time.minute, 0, 0);
    onChange(newDate);
  };

  const handleDateSelect = (day: number) => {
    const newDate = new Date(viewYear, viewMonth, day, selectedDate.hour, selectedDate.minute);
    onChange(newDate);
    setShowCalendar(false);
  };

  const handleHourChange = (hour: number) => {
    const newDate = new Date(value);
    newDate.setHours(hour);
    onChange(newDate);
  };

  const handleMinuteChange = (minute: number) => {
    const newDate = new Date(value);
    newDate.setMinutes(minute);
    onChange(newDate);
  };

  const daysInMonth = useMemo(() => {
    return new Date(viewYear, viewMonth + 1, 0).getDate();
  }, [viewYear, viewMonth]);

  const firstDayOfMonth = useMemo(() => {
    return new Date(viewYear, viewMonth, 1).getDay();
  }, [viewYear, viewMonth]);

  const calendarDays = useMemo(() => {
    const days: (number | null)[] = [];
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    return days;
  }, [firstDayOfMonth, daysInMonth]);

  const isDateDisabled = (day: number): boolean => {
    if (!minDate) return false;
    const checkDate = new Date(viewYear, viewMonth, day);
    checkDate.setHours(0, 0, 0, 0);
    const minDateClean = new Date(minDate);
    minDateClean.setHours(0, 0, 0, 0);
    return checkDate < minDateClean;
  };

  const isToday = (day: number): boolean => {
    const today = new Date();
    return (
      day === today.getDate() &&
      viewMonth === today.getMonth() &&
      viewYear === today.getFullYear()
    );
  };

  const isSelected = (day: number): boolean => {
    return (
      day === selectedDate.day &&
      viewMonth === selectedDate.month &&
      viewYear === selectedDate.year
    );
  };

  const navigateMonth = (delta: number) => {
    let newMonth = viewMonth + delta;
    let newYear = viewYear;
    if (newMonth > 11) {
      newMonth = 0;
      newYear++;
    } else if (newMonth < 0) {
      newMonth = 11;
      newYear--;
    }
    setViewMonth(newMonth);
    setViewYear(newYear);
  };

  const formatDisplayDate = () => {
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    };
    return value.toLocaleString('en-US', options);
  };

  return (
    <div className="space-y-4">
      {label && (
        <label className="block text-sm font-medium text-[hsl(var(--text-primary))]">{label}</label>
      )}

      {/* Selected Date Display */}
      <div
        onClick={() => setShowCalendar(!showCalendar)}
        className="cursor-pointer bg-gradient-to-r from-[hsl(var(--cyan-500)/0.1)] to-[hsl(var(--cyan-400)/0.05)] border border-[hsl(var(--cyan-400)/0.3)] rounded-xl p-4 hover:border-[hsl(var(--cyan-400)/0.5)] transition-all group"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="text-2xl">📅</div>
            <div>
              <p className="text-lg font-semibold text-[hsl(var(--text-primary))]">{formatDisplayDate()}</p>
              <p className="text-xs text-[hsl(var(--text-muted))]">Click to change</p>
            </div>
          </div>
          <div className="text-lg text-[hsl(var(--text-muted))] group-hover:text-[hsl(var(--cyan-400))] transition-colors">
            {showCalendar ? '▲' : '▼'}
          </div>
        </div>
      </div>

      {/* Quick Select Buttons */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-[hsl(var(--text-muted))]">Quick Select</p>
        <div className="flex flex-wrap gap-2">
          {QUICK_OPTIONS.map((option) => (
            <button
              key={option.label}
              type="button"
              onClick={() => handleQuickSelect(option)}
              className="flex items-center gap-1.5 px-3 py-2 bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] rounded-full hover:border-[hsl(var(--cyan-400)/0.5)] hover:bg-[hsl(var(--cyan-400)/0.1)] transition-all text-xs font-medium text-[hsl(var(--text-secondary))] hover:text-[hsl(var(--cyan-300))]"
            >
              <span className="text-sm">{option.icon}</span>
              <span>{option.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Calendar Panel */}
      {showCalendar && (
        <div className="bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] rounded-xl p-3 space-y-2 animate-fade-in max-w-xs">
          {/* Month/Year Navigation */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigateMonth(-1)}
              className="p-2 hover:bg-[hsl(var(--bg-subtle))] rounded-lg transition-colors text-[hsl(var(--text-secondary))] hover:text-[hsl(var(--cyan-400))]"
            >
              ←
            </button>
            <h3 className="text-sm font-semibold text-[hsl(var(--text-primary))]">
              {MONTHS[viewMonth]} {viewYear}
            </h3>
            <button
              type="button"
              onClick={() => navigateMonth(1)}
              className="p-2 hover:bg-[hsl(var(--bg-subtle))] rounded-lg transition-colors text-[hsl(var(--text-secondary))] hover:text-[hsl(var(--cyan-400))]"
            >
              →
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="text-center text-[10px] font-medium text-[hsl(var(--text-muted))] py-1"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, index) => (
              <div key={index} className="aspect-square">
                {day && (
                  <button
                    type="button"
                    onClick={() => !isDateDisabled(day) && handleDateSelect(day)}
                    disabled={isDateDisabled(day)}
                    className={`w-full h-full flex items-center justify-center rounded-lg text-xs font-medium transition-all
                      ${isSelected(day)
                        ? 'bg-gradient-to-br from-[hsl(var(--cyan-500))] to-[hsl(var(--cyan-600))] text-[hsl(var(--bg-base))] glow-cyan'
                        : isToday(day)
                          ? 'bg-[hsl(var(--cyan-400)/0.15)] text-[hsl(var(--cyan-300))] border border-[hsl(var(--cyan-400)/0.3)]'
                          : isDateDisabled(day)
                            ? 'text-[hsl(var(--text-dim))] cursor-not-allowed opacity-40'
                            : 'text-[hsl(var(--text-secondary))] hover:bg-[hsl(var(--bg-subtle))] hover:text-[hsl(var(--text-primary))]'
                      }`}
                  >
                    {day}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Time Selection */}
      <div className="space-y-3">
        <p className="text-xs font-medium text-[hsl(var(--text-muted))]">Select Time</p>

        {/* Popular Times */}
        <div className="flex flex-wrap gap-2">
          {POPULAR_TIMES.map((time) => (
            <button
              key={time.label}
              type="button"
              onClick={() => handleTimeSelect(time)}
              className={`flex items-center gap-1.5 px-3 py-2 border rounded-xl transition-all text-xs font-medium
                ${selectedDate.hour === time.hour && selectedDate.minute === time.minute
                  ? 'border-[hsl(var(--cyan-400)/0.5)] bg-[hsl(var(--cyan-400)/0.15)] text-[hsl(var(--cyan-300))] glow-cyan'
                  : 'border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-secondary))] hover:border-[hsl(var(--cyan-400)/0.3)] hover:text-[hsl(var(--text-primary))]'
                }`}
            >
              <span className="text-sm">{time.icon}</span>
              <span>{time.label}</span>
              <span className="text-[hsl(var(--text-muted))] text-[10px]">
                {time.hour > 12 ? time.hour - 12 : time.hour}{time.hour >= 12 ? 'pm' : 'am'}
              </span>
            </button>
          ))}
        </div>

        {/* Custom Time Picker */}
        <div className="flex items-center gap-3 bg-[hsl(var(--bg-subtle))] rounded-xl p-3">
          <span className="text-lg">⏰</span>
          <div className="flex items-center gap-2">
            {/* Hour Selector */}
            <select
              value={selectedDate.hour}
              onChange={(e) => handleHourChange(parseInt(e.target.value))}
              className="bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] rounded-lg px-3 py-2 text-sm font-semibold text-[hsl(var(--text-primary))] focus:border-[hsl(var(--cyan-400)/0.5)] focus:outline-none focus:ring-2 focus:ring-[hsl(var(--cyan-400)/0.2)] appearance-none cursor-pointer"
            >
              {Array.from({ length: 24 }, (_, i) => (
                <option key={i} value={i} className="bg-[hsl(var(--bg-surface))] text-[hsl(var(--text-primary))]">
                  {String(i).padStart(2, '0')}
                </option>
              ))}
            </select>
            <span className="text-lg font-bold text-[hsl(var(--text-muted))]">:</span>
            {/* Minute Selector */}
            <select
              value={selectedDate.minute}
              onChange={(e) => handleMinuteChange(parseInt(e.target.value))}
              className="bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] rounded-lg px-3 py-2 text-sm font-semibold text-[hsl(var(--text-primary))] focus:border-[hsl(var(--cyan-400)/0.5)] focus:outline-none focus:ring-2 focus:ring-[hsl(var(--cyan-400)/0.2)] appearance-none cursor-pointer"
            >
              {[0, 15, 30, 45].map((min) => (
                <option key={min} value={min} className="bg-[hsl(var(--bg-surface))] text-[hsl(var(--text-primary))]">
                  {String(min).padStart(2, '0')}
                </option>
              ))}
            </select>
          </div>
          <span className="text-xs text-[hsl(var(--text-muted))] font-medium">
            {selectedDate.hour >= 12 ? 'PM' : 'AM'}
          </span>
        </div>
      </div>
    </div>
  );
}
