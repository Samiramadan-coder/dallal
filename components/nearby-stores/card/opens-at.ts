// The docs don't show what opens_at looks like, so both a clock time ("09:00")
// and a date are formatted; anything else is shown as the API sent it
export function formatOpensAt(value: string, locale: string) {
  const time = /^(\d{1,2}):(\d{2})/.exec(value);
  const date = time
    ? new Date(2000, 0, 1, Number(time[1]), Number(time[2]))
    : new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat(locale, {
    ...(time || date.toDateString() === new Date().toDateString()
      ? {}
      : { weekday: "short" }),
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}
