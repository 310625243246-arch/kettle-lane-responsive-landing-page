// hours.js: the cafe's opening hours, and the sign at the top of the page that says whether it is open.
// Nothing here touches the page, so check.mjs can test every function on its own.
//
// HOURS has one entry for each day, in the order JavaScript numbers them: date.getDay() is 0 on Sunday,
// 1 on Monday, and so on to 6 on Saturday. A day is null when the cafe is closed all day, or the opening
// and closing times as 24-hour text: { open: '07:30', close: '21:00' }. The closing time itself is closed.

export const HOURS = [
  { open: '08:00', close: '14:00' },   // Sunday
  { open: '07:30', close: '21:00' },   // Monday
  null,                                // Tuesday: closed
  { open: '07:30', close: '21:00' },   // Wednesday
  { open: '07:30', close: '21:00' },   // Thursday
  { open: '07:30', close: '23:00' },   // Friday
  { open: '08:00', close: '23:00' },   // Saturday
];

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const SOON = 30;                 // "Closing soon" in the last 30 minutes

// '21:00' becomes '9:00 pm', '07:30' becomes '7:30 am', '12:00' is '12:00 pm' and '00:15' is '12:15 am'.
export function formatTime(time) {
  const [h, m] = time.split(':').map(Number);
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}

// TODO 6: two functions.
//   toMinutes(time): minutes since midnight, from 24-hour text: '07:30' is 450, '21:00' is 1260, '00:00' is 0.
//     Anything else must throw an Error (such as '7:30', '24:00', '9 pm' or ''): test it with the
//     regular expression /^([01]\d|2[0-3]):([0-5]\d)$/ first.
//   isOpen(hours, date): true when the cafe is open at that moment. Take the day's entry,
//     hours[date.getDay()]: null means closed. Otherwise compare the minutes of date
//     (date.getHours() * 60 + date.getMinutes()) with the opening and closing minutes. Opening time is open;
//     closing time is closed.
export function toMinutes(time) {
  if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(time)) {
    throw new Error('Invalid time format');
  }

  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function isOpen(hours, date) {
  const today = hours[date.getDay()];

  if (today === null) {
    return false;
  }

  const currentMinutes = date.getHours() * 60 + date.getMinutes();
  const openMinutes = toMinutes(today.open);
  const closeMinutes = toMinutes(today.close);

  return currentMinutes >= openMinutes && currentMinutes < closeMinutes;
}
// TODO 7: the words of the sign, for the moment date. Use formatTime for every time. In this order:
//   - open, with more than SOON minutes left:   'Open now, until 9:00 pm'
//   - open, with SOON minutes or fewer left:     'Closing soon, at 9:00 pm'
//   - closed, and it opens later the same day:   'Closed now, opens at 7:30 am'
//   - closed, and it opens the next day:         'Closed now, opens tomorrow at 7:30 am'
//   - closed, and it opens on a later day:       'Closed now, opens Wednesday at 7:30 am'
//   - closed, and no day of the week opens:      'Closed for now'
// To find the next opening, look at today, then each day after it, up to a week ahead (offset 0 to 7):
// the day number is (date.getDay() + offset) % 7.
// Do not change date itself (no date.setDate): work with numbers.
export function statusText(hours, date) {
  const currentMinutes = date.getHours() * 60 + date.getMinutes();
const today = hours[date.getDay()];

// Check whether the cafe is open now
if (isOpen(hours, date)) {
  const closingMinutes = toMinutes(today.close);
  const remaining = closingMinutes - currentMinutes;

  if (remaining <= SOON) {
    return `Closing soon, at ${formatTime(today.close)}`;
  }

  return `Open now, until ${formatTime(today.close)}`;
}

// Find the next opening day
for (let offset = 0; offset <= 7; offset++) {
  const day = (date.getDay() + offset) % 7;
  const nextHours = hours[day];

  if (nextHours === null) {
    continue;
  }

  const openingMinutes = toMinutes(nextHours.open);

  if (offset === 0 && openingMinutes <= currentMinutes) {
    continue;
  }

  if (offset === 0) {
    return `Closed now, opens at ${formatTime(nextHours.open)}`;
  }

  if (offset === 1) {
    return `Closed now, opens tomorrow at ${formatTime(nextHours.open)}`;
  }

  return `Closed now, opens ${DAY_NAMES[day]} at ${formatTime(nextHours.open)}`;
}

return 'Closed for now';
}
