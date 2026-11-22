// async route'dagi xatolarni umumiy xato ishlovchiga uzatadi
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Postgres xatolarini tushunarli HTTP javobga aylantiradi
function errorHandler(err, req, res, next) {
  console.error(err.message);
  if (err.code === '23514') {
    return res.status(400).json({ error: "Qoldiq yetarli emas yoki qiymat noto'g'ri" });
  }
  if (err.code === '23505') {
    return res.status(409).json({ error: 'Bunday yozuv allaqachon mavjud' });
  }
  if (err.code === '23503') {
    return res.status(409).json({ error: "Bog'langan yozuvlar bor, o'chirib/ishlatib bo'lmaydi" });
  }
  if (err.status) {
    return res.status(err.status).json({ error: err.message });
  }
  res.status(500).json({ error: 'Server xatosi' });
}

function httpError(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}

module.exports = { wrap, errorHandler, httpError };
