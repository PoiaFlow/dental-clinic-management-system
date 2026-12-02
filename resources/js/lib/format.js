// src/lib/format.js — shared helpers (replace your current copy; one function added)
const CURRENCY = 'Rs.'; // change once, used everywhere

export const formatMoney = (n) =>
    `${CURRENCY} ${Number(n || 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

// "2025-11-20" -> "20 Nov 2025" (no timezone shift)
export const formatDate = (d) =>
    d
        ? new Date(`${String(d).slice(0, 10)}T00:00:00`).toLocaleDateString(
              'en-GB',
              {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
              },
          )
        : '—';

// "2025-11-20T14:30" -> "20 Nov 2025, 02:30 pm"
export const formatDateTime = (d) =>
    d
        ? new Date(d).toLocaleString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
              hour12: true,
          })
        : '—';

export const dateTimeLocal = (value) => {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value).slice(0, 16);
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().slice(0, 16);
};

// Current local time for <input type="datetime-local">
export const nowForInput = () => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
};
