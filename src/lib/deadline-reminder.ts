/**
 * The nearest deadline pops up once for each login and each fresh opening of the site, not on
 * every page or reload. Session storage has exactly that lifetime; logging in clears it as well.
 */
const SHOWN_KEY = 'athena-deadline-reminder-shown';

export function wasReminderShown(): boolean {
  try {
    return sessionStorage.getItem(SHOWN_KEY) !== null;
  } catch {
    return false;
  }
}

export function markReminderShown() {
  try {
    sessionStorage.setItem(SHOWN_KEY, '1');
  } catch {
    // Storage is blocked: the reminder still closes, it only comes back after a reload.
  }
}

export function resetReminder() {
  try {
    sessionStorage.removeItem(SHOWN_KEY);
  } catch {
    // Nothing was stored.
  }
}
