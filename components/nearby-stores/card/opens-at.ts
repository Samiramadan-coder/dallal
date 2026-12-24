// opens_at is an ISO time with the store's offset ("2026-12-24T16:30:00+04:00").
// It is shown in the store's own time, not the visitor's; a bare clock time
// ("09:00") also works, and anything else is shown as the API sent it
export function formatOpensAt(value: string, locale: string) {
  const time = /^(\d{1,2}):(\d{2})$/.exec(value);
  if (time) {
    const date = new Date(2000, 0, 1, Number(time[1]), Number(time[2]));
    return new Intl.DateTimeFormat(locale, {
      hour: "numeric",
      minute: "2-digit",
    }).format(date);
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const offset = /([+-]\d{2}:\d{2})$/.exec(value)?.[1];
  const timeZone = offset ? zoneFor(offset) : undefined;
  const day = (d: Date) =>
    new Intl.DateTimeFormat("en", { timeZone, dateStyle: "short" }).format(d);

  return new Intl.DateTimeFormat(locale, {
    timeZone,
    ...(day(date) === day(new Date()) ? {} : { weekday: "short" }),
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

// Engines without offset time zones fall back to the visitor's
function zoneFor(offset: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone: offset });
    return offset;
  } catch {
    return undefined;
  }
}
