const { Pool } = require('pg');

const pool = new Pool({
    connectionString: 'postgresql://ombor:moI7nxUyQL7Evdi4BSNrWrQd7TwLC9I8@dpg-dbsro6bm8hqs73comuf0-a.oregon-postgres.render.com/ombor_47fb',

    ssl: process.env.DB_SSL === 'false' ?
        false : { rejectUnauthorized: false },
});

module.exports = pool;