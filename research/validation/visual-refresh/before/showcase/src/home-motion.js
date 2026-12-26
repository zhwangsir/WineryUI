import { useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";

const QUERY = "(prefers-reduced-motion: reduce)";

function getPreference() {
  if (typeof window === "undefined" || !window.matchMedia) return null;
  return window.matchMedia(QUERY).matches;
}

function subscribe(onChange) {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const media = window.matchMedia(QUERY);
  if (media.addEventListener) {
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }
  media.addListener(onChange);
  return () => media.removeListener(onChange);
}

// Motion's installed hook captures the first preference only. Keep its fallback,
// but subscribe to live browser changes so scroll and active hover also stop.
export function useHomeReducedMotion() {
  const motionPreference = useReducedMotion();
  const livePreference = useSyncExternalStore(subscribe, getPreference, () => true);
  return livePreference ?? motionPreference ?? true;
}
