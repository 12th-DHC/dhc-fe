import {
  useRef,
  type MouseEvent,
  type PointerEvent,
  type WheelEvent,
} from "react";

const SWIPE_DISTANCE = 40;
const WHEEL_IDLE_MS = 120;
const WHEEL_COOLDOWN_MS = 300;

export function useHorizontalSwipe(onSwipe: (step: 1 | -1) => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const wheel = useRef({ distance: 0, time: 0, delta: 0, firedAt: 0, locked: false });

  const onPointerDown = (e: PointerEvent) => {
    swiped.current = false;
    start.current = e.isPrimary && e.button === 0 ? { x: e.clientX, y: e.clientY } : null;
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!start.current) return;

    const dx = e.clientX - start.current.x;
    const dy = e.clientY - start.current.y;

    if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) <= Math.abs(dy)) return;

    start.current = null;
    swiped.current = true;
    onSwipe(dx < 0 ? 1 : -1);
  };

  const onPointerEnd = () => {
    start.current = null;
  };

  const onClickCapture = (e: MouseEvent) => {
    if (!swiped.current) return;
    swiped.current = false;
    e.preventDefault();
    e.stopPropagation();
  };

  const onWheel = (e: WheelEvent) => {
    const state = wheel.current;

    const delta = Math.abs(e.deltaX);
    const isNewPush =
      e.timeStamp - state.firedAt > WHEEL_COOLDOWN_MS && delta > state.delta * 1.5 + 4;

    if (e.timeStamp - state.time > WHEEL_IDLE_MS || (state.locked && isNewPush)) {
      state.distance = 0;
      state.locked = false;
    }
    state.time = e.timeStamp;
    state.delta = delta;

    if (state.locked || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;

    state.distance += e.deltaX;
    if (Math.abs(state.distance) < SWIPE_DISTANCE) return;

    state.locked = true;
    state.firedAt = e.timeStamp;
    onSwipe(state.distance > 0 ? 1 : -1);
  };

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp: onPointerEnd,
    onPointerCancel: onPointerEnd,
    onPointerLeave: onPointerEnd,
    onClickCapture,
    onWheel,
  };
}
