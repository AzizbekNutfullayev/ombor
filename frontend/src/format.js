export const num = (v) => Number(v || 0).toLocaleString('ru-RU');
export const money = (v) => `${num(v)} so'm`;

export const dt = (v) =>
  new Date(v).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' });

// "2026-11-15T00:00:00.000Z" -> "15.11.2026" (vaqt zonasi siljishisiz)
export const day = (v) => String(v).slice(0, 10).split('-').reverse().join('.');
