export const DEFAULT_TIME_LIMIT = 5 * 60;

export function validTimeLimitMinutes(minutes: number) {
  return Number.isSafeInteger(minutes * 60) && minutes > 0 && minutes % 5 === 0;
}

export function countdownSeconds(elapsed: number, timeLimit = DEFAULT_TIME_LIMIT) {
  return Math.max(0, timeLimit - Math.floor(Math.max(0, elapsed)));
}