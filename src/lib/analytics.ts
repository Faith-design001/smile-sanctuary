type EventProps = Record<string, string | number | boolean | null | undefined>;

/**
 * Portfolio analytics shim. No patient data, photographs or personal
 * information are collected. Replace with a real provider in production.
 */
export function track(event: string, props: EventProps = {}) {
  if (typeof window === 'undefined') return;
  const detail = { event, props: { ...props }, at: Date.now() };

  const w = window as Window & {
    dataLayer?: Array<Record<string, unknown>>;
  };

  if (Array.isArray(w.dataLayer)) w.dataLayer.push(detail);
  if (import.meta.env.DEV) console.debug('[smile-analytics]', event, props);
}
