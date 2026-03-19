import { useState, useCallback, useRef } from "react";

interface RateLimitConfig {
  maxAttempts: number;
  windowMs: number;
  cooldownMs?: number;
}

interface RateLimitState {
  isLimited: boolean;
  remainingAttempts: number;
  cooldownEndsAt: number | null;
  secondsUntilReset: number;
}

export function useRateLimit(config: RateLimitConfig) {
  const { maxAttempts, windowMs, cooldownMs = 60000 } = config;
  const attemptsRef = useRef<number[]>([]);
  const [state, setState] = useState<RateLimitState>({
    isLimited: false,
    remainingAttempts: maxAttempts,
    cooldownEndsAt: null,
    secondsUntilReset: 0,
  });

  const checkLimit = useCallback((): boolean => {
    const now = Date.now();

    // Check if in cooldown
    if (state.cooldownEndsAt && now < state.cooldownEndsAt) {
      setState((prev) => ({
        ...prev,
        secondsUntilReset: Math.ceil((prev.cooldownEndsAt! - now) / 1000),
      }));
      return false;
    }

    // Clear cooldown if expired
    if (state.cooldownEndsAt && now >= state.cooldownEndsAt) {
      attemptsRef.current = [];
      setState({
        isLimited: false,
        remainingAttempts: maxAttempts,
        cooldownEndsAt: null,
        secondsUntilReset: 0,
      });
    }

    // Clean old attempts outside window
    attemptsRef.current = attemptsRef.current.filter(
      (timestamp) => now - timestamp < windowMs
    );

    const remaining = maxAttempts - attemptsRef.current.length;

    if (remaining <= 0) {
      const cooldownEndsAt = now + cooldownMs;
      setState({
        isLimited: true,
        remainingAttempts: 0,
        cooldownEndsAt,
        secondsUntilReset: Math.ceil(cooldownMs / 1000),
      });
      return false;
    }

    return true;
  }, [maxAttempts, windowMs, cooldownMs, state.cooldownEndsAt]);

  const recordAttempt = useCallback(() => {
    attemptsRef.current.push(Date.now());
    const remaining = maxAttempts - attemptsRef.current.length;
    setState((prev) => ({
      ...prev,
      remainingAttempts: Math.max(0, remaining),
    }));
  }, [maxAttempts]);

  const reset = useCallback(() => {
    attemptsRef.current = [];
    setState({
      isLimited: false,
      remainingAttempts: maxAttempts,
      cooldownEndsAt: null,
      secondsUntilReset: 0,
    });
  }, [maxAttempts]);

  return {
    ...state,
    checkLimit,
    recordAttempt,
    reset,
  };
}
