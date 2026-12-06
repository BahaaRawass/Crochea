const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const shortDate = new Intl.DateTimeFormat("en", { day: "numeric", month: "short" });

/** "Just now", "2 hours ago", "Yesterday", "3 days ago", then a date. */
export function timeAgo(date: string, now = Date.now()) {
  const minutes = Math.round((now - new Date(date).getTime()) / 60000);
  let text: string;
  if (minutes < 1) text = "just now";
  else if (minutes < 60) text = relative.format(-minutes, "minute");
  else if (minutes < 60 * 24) text = relative.format(-Math.round(minutes / 60), "hour");
  else if (minutes < 60 * 24 * 7) text = relative.format(-Math.round(minutes / (60 * 24)), "day");
  else text = shortDate.format(new Date(date));
  return text.charAt(0).toUpperCase() + text.slice(1);
}
