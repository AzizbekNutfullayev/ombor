require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./db');
const { errorHandler } = require('./utils');
const { categories, suppliers, customers } = require('./routes/lookups');

const app = express();
app.use(cors());
app.use(express.json());

// Render va CI/CD uchun sog'liq tekshiruvi (bazani ham tekshiradi)
app.get('/health', async(req, res) => {
    try {
        await pool.query('SELECT 1');
        res.json({ status: 'ok', db: 'ok' });
    } catch (e) {
        res.status(503).json({ status: 'error', db: 'down' });
    }
});

app.use('/api/products', require('./routes/products'));
app.use('/api/categories', categories);
app.use('/api/suppliers', suppliers);
app.use('/api/customers', customers);
app.use('/api/purchases', require('./routes/purchases'));
app.use('/api/sales', require('./routes/sales'));
app.use('/api/reports', require('./routes/reports'));

app.use((req, res) => res.status(404).json({ error: 'Topilmadi' }));
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
if (require.main === module) {
    app.listen(PORT, () => console.log(`Server ${PORT}-portda ishlayapti`));
}

module.exports = app;


//fedfefef