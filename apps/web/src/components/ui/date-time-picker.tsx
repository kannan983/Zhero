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
    <div className="space-y-3">
      {label && (
        <label className="block text-sm font-medium text-gray-700">{label}</label>
      )}

      {/* Selected Date Display */}
      <div
        onClick={() => setShowCalendar(!showCalendar)}
        className="cursor-pointer bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-lg p-3 hover:border-indigo-400 transition-all"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="text-xl">📅</div>
            <div>
              <p className="text-base font-semibold text-gray-900">{formatDisplayDate()}</p>
              <p className="text-xs text-gray-500">Click to change</p>
            </div>
          </div>
          <div className="text-lg text-gray-400">{showCalendar ? '▲' : '▼'}</div>
        </div>
      </div>

      {/* Quick Select Buttons */}
      <div className="space-y-1">
        <p className="text-xs font-medium text-gray-600">Quick Select</p>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_OPTIONS.map((option) => (
            <button
              key={option.label}
              type="button"
              onClick={() => handleQuickSelect(option)}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-white border border-gray-200 rounded-full hover:border-indigo-400 hover:bg-indigo-50 transition-all text-xs font-medium text-gray-700"
            >
              <span className="text-sm">{option.icon}</span>
              <span>{option.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Calendar Panel */}
      {showCalendar && (
        <div className="bg-white border border-gray-200 rounded-lg p-2 shadow-lg space-y-1 animate-in slide-in-from-top-2 duration-200 max-w-xs">
          {/* Month/Year Navigation */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigateMonth(-1)}
              className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors text-base"
            >
              ←
            </button>
            <h3 className="text-sm font-semibold text-gray-900">
              {MONTHS[viewMonth]} {viewYear}
            </h3>
            <button
              type="button"
              onClick={() => navigateMonth(1)}
              className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors text-base"
            >
              →
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-0.5">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="text-center text-[10px] font-medium text-gray-500 py-1"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-0.5">
            {calendarDays.map((day, index) => (
              <div key={index} className="aspect-square">
                {day && (
                  <button
                    type="button"
                    onClick={() => !isDateDisabled(day) && handleDateSelect(day)}
                    disabled={isDateDisabled(day)}
                    className={`w-full h-full flex items-center justify-center rounded text-xs font-medium transition-all
                      ${isSelected(day)
                        ? 'bg-indigo-600 text-white'
                        : isToday(day)
                          ? 'bg-indigo-100 text-indigo-700 border border-indigo-300'
                          : isDateDisabled(day)
                            ? 'text-gray-300 cursor-not-allowed'
                            : 'text-gray-700 hover:bg-gray-100'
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
      <div className="space-y-2">
        <p className="text-xs font-medium text-gray-600">Select Time</p>

        {/* Popular Times */}
        <div className="flex flex-wrap gap-1.5">
          {POPULAR_TIMES.map((time) => (
            <button
              key={time.label}
              type="button"
              onClick={() => handleTimeSelect(time)}
              className={`flex items-center gap-1 px-2 py-1.5 border rounded-lg transition-all text-xs font-medium
                ${selectedDate.hour === time.hour && selectedDate.minute === time.minute
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-indigo-300'
                }`}
            >
              <span className="text-sm">{time.icon}</span>
              <span>{time.label}</span>
              <span className="text-gray-400 text-xs">
                {time.hour > 12 ? time.hour - 12 : time.hour}{time.hour >= 12 ? 'pm' : 'am'}
              </span>
            </button>
          ))}
        </div>

        {/* Custom Time Picker */}
        <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-2">
          <span className="text-base">⏰</span>
          <div className="flex items-center gap-1">
            {/* Hour Selector */}
            <select
              value={selectedDate.hour}
              onChange={(e) => handleHourChange(parseInt(e.target.value))}
              className="bg-white border border-gray-200 rounded-md px-2 py-1 text-sm font-semibold text-gray-900 focus:border-indigo-500 focus:ring-indigo-500"
            >
              {Array.from({ length: 24 }, (_, i) => (
                <option key={i} value={i}>
                  {String(i).padStart(2, '0')}
                </option>
              ))}
            </select>
            <span className="text-base font-bold text-gray-400">:</span>
            {/* Minute Selector */}
            <select
              value={selectedDate.minute}
              onChange={(e) => handleMinuteChange(parseInt(e.target.value))}
              className="bg-white border border-gray-200 rounded-md px-2 py-1 text-sm font-semibold text-gray-900 focus:border-indigo-500 focus:ring-indigo-500"
            >
              {[0, 15, 30, 45].map((min) => (
                <option key={min} value={min}>
                  {String(min).padStart(2, '0')}
                </option>
              ))}
            </select>
          </div>
          <span className="text-xs text-gray-500">
            {selectedDate.hour >= 12 ? 'PM' : 'AM'}
          </span>
        </div>
      </div>
    </div>
  );
}
