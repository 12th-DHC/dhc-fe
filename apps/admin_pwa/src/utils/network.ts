import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from "axios";

type NetworkState = "ok" | "slow" | "dismissed";

const SLOW_TIMEOUT = 5000;

const timers = new WeakMap<InternalAxiosRequestConfig, number>();
const listeners = new Set<() => void>();

let state: NetworkState = "ok";

function setState(next: NetworkState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function markSlow() {
  if (state === "ok") setState("slow");
}

function finish(config?: InternalAxiosRequestConfig) {
  if (!config) return false;

  const timer = timers.get(config);
  window.clearTimeout(timer);
  timers.delete(config);

  return timer !== undefined;
}

export function subscribeNetwork(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function getNetworkState() {
  return state;
}

export function dismissSlowNetwork() {
  setState("dismissed");
}

export function watchNetwork(instance: AxiosInstance) {
  instance.interceptors.request.use((config) => {
    const timer = window.setTimeout(() => {
      timers.set(config, 0);
      markSlow();
    }, SLOW_TIMEOUT);
    timers.set(config, timer);

    return config;
  });

  instance.interceptors.response.use(
    (response) => {
      const isSlow = timers.get(response.config) === 0;
      if (finish(response.config) && !isSlow) setState("ok");

      return response;
    },
    (error) => {
      finish(error.config);
      if (!error.response && !axios.isCancel(error)) markSlow();

      return Promise.reject(error);
    },
  );
}
