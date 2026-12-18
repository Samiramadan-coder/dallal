// A tiny toast store. Same call shape as before: toast("x"), toast.success("x"),
// with optional { description, action }. The Toaster component renders it
export type ToastKind = "default" | "success" | "error" | "info" | "warning";

export type ToastOptions = {
  description?: string;
  action?: { label: string; onClick: () => void };
  duration?: number;
};

export type ToastItem = ToastOptions & {
  id: number;
  kind: ToastKind;
  message: string;
};

type Listener = () => void;

let items: ToastItem[] = [];
let nextId = 1;
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((l) => l());
}

export function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getToasts = () => items;
// One shared array: useSyncExternalStore needs the same reference each call
const serverToasts: ToastItem[] = [];
export const getServerToasts = () => serverToasts;

export function dismiss(id: number) {
  items = items.filter((t) => t.id !== id);
  emit();
}

function push(kind: ToastKind, message: string, options?: ToastOptions) {
  const id = nextId++;
  items = [...items.slice(-2), { id, kind, message, ...options }];
  emit();
  return id;
}

export const toast = Object.assign(
  (message: string, options?: ToastOptions) => push("default", message, options),
  {
    success: (message: string, options?: ToastOptions) => push("success", message, options),
    error: (message: string, options?: ToastOptions) => push("error", message, options),
    info: (message: string, options?: ToastOptions) => push("info", message, options),
    warning: (message: string, options?: ToastOptions) => push("warning", message, options),
    dismiss,
  },
);
