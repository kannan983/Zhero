/**
 * Timer Components
 *
 * Complete timer display system for Zhero countdown timers.
 *
 * Components:
 * - FlipDigit: Single animated digit card with 3D flip effect
 * - FlipClock: Full clock display with days, hours, minutes, seconds
 * - CountdownTimer: Complete timer with states and progress
 * - ConfettiCelebration: T-0 celebration effect
 * - CompletionModal: Password confirmation modal
 *
 * Hooks:
 * - useCountdown: Timer logic with T-/T+ states
 * - useMultipleCountdowns: Efficient multi-timer management
 * - useConfetti: Confetti state management
 *
 * @example
 * ```tsx
 * import {
 *   CountdownTimer,
 *   ConfettiCelebration,
 *   CompletionModal,
 *   useConfetti,
 * } from '@/components/timer';
 *
 * function MyCountdown() {
 *   const { isActive, trigger, ConfettiComponent } = useConfetti();
 *
 *   return (
 *     <>
 *       <CountdownTimer
 *         targetDate={new Date('2025-01-01')}
 *         createdAt={new Date()}
 *         onCelebrate={trigger}
 *       />
 *       {ConfettiComponent}
 *     </>
 *   );
 * }
 * ```
 */

// Components
export { FlipDigit } from './flip-digit';
export type { FlipDigitProps, FlipDigitSize } from './flip-digit';

export { FlipClock } from './flip-clock';
export type { FlipClockProps } from './flip-clock';

export { CountdownTimer } from './countdown-timer';
export type { CountdownTimerProps } from './countdown-timer';

export { ConfettiCelebration, useConfetti } from './confetti-celebration';
export type { ConfettiCelebrationProps } from './confetti-celebration';

export { CompletionModal } from './completion-modal';
export type { CompletionModalProps } from './completion-modal';

// Re-export hooks from their source
export {
  useCountdown,
  useMultipleCountdowns,
  formatTimeValue,
  formatCountdownDisplay,
} from '@/hooks/use-countdown';
export type { TimeLeft } from '@/hooks/use-countdown';
