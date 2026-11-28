// SQL fayllarni to'g'ri tartibda ishga tushiradi (psql o'rnatmasdan ham ishlaydi).
//   node db/run.js reset    -> hamma narsani o'chiradi (db/00_drop.sql)
//   node db/run.js schema   -> jadvallar, indekslar, triggerlar, view'lar (db/schema/*.sql)
//   node db/run.js seed     -> test ma'lumotlar (db/seeds/*.sql)
//   node db/run.js all      -> reset + schema + seed (standart)
// Bitta fayl:  node db/run.js file db/schema/05_products.sql
const fs = require('fs');
const path = require('path');
const pool = require('../db');

const dir = __dirname;
const sqlFiles = (sub) =>
  fs.readdirSync(path.join(dir, sub))
    .filter((f) => f.endsWith('.sql'))
    .sort() // 01_, 02_, ... raqamlar tartibni belgilaydi
    .map((f) => path.join(dir, sub, f));

const STEPS = {
  reset: () => [path.join(dir, '00_drop.sql')],
  schema: () => sqlFiles('schema'),
  seed: () => sqlFiles('seeds'),
};

async function runFiles(files) {
  const client = await pool.connect();
  let current = '';
  try {
    await client.query('BEGIN'); // bitta xato bo'lsa, hammasi bekor bo'ladi
    for (const file of files) {
      current = path.relative(process.cwd(), file);
      await client.query(fs.readFileSync(file, 'utf8'));
      console.log('  ok  ', current);
    }
    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    console.error(`\nXATO: ${current}\n${e.message}`);
    if (e.position) console.error(`(faylning ${e.position}-belgisi atrofida)`);
    process.exitCode = 1;
  } finally {
    client.release();
  }
}

(async () => {
  const [cmd = 'all', arg] = process.argv.slice(2);
  let files;
  if (cmd === 'all') files = [...STEPS.reset(), ...STEPS.schema(), ...STEPS.seed()];
  else if (cmd === 'file' && arg) files = [path.resolve(arg)];
  else if (STEPS[cmd]) files = STEPS[cmd]();
  else {
    console.error('Buyruq: reset | schema | seed | all | file <yo\'l>');
    process.exit(1);
  }
  await runFiles(files);
  await pool.end();
  if (!process.exitCode) console.log('\nTayyor.');
})();
