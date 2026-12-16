const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./db');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Test server
app.get('/', (req, res) => {
    res.send('Backend is running!');
});

// API: Get menu items
app.get('/menu', (req, res) => {
    db.query('SELECT * FROM menu', (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

// API: Place order
app.post('/order', (req, res) => {
    console.log("API HIT ✅");
    console.log(req.body);

    const { items, total, utr, payment_method, table_no } = req.body;

    if (!table_no) {
        return res.status(400).json({ error: "Table number is required" });
    }

    // UTR is only required for online payments
    if (payment_method === "online" && (!utr || utr.length < 6)) {
        return res.status(400).json({ error: "Valid UTR required for online payment" });
    }

    db.query(
        'INSERT INTO orders (items, total, utr, status, payment_method, table_no) VALUES (?, ?, ?, ?, ?, ?)',
        [JSON.stringify(items), total, utr, 'pending', payment_method, table_no],
        (err, result) => {
            if (err) {
                console.log("DB insert error:", err);
                return res.status(500).send(err);
            }

            res.json({ orderId: result.insertId });
        }
    );
});
// API: Get all orders (for kitchen display)
app.get('/orders', (req, res) => {
    db.query('SELECT * FROM orders ORDER BY order_id DESC', (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

// API: Update order status (mark as done)
app.put('/orders/:id', (req, res) => {
    const id = req.params.id;
    const { status } = req.body;

    db.query(
        'UPDATE orders SET status=? WHERE order_id=?',
        [status, id],
        (err, result) => {
            if (err) return res.status(500).send(err);
            res.json({ message: 'Order updated successfully' });
        }
    );
});

// Start server
app.listen(3000, () => console.log('Server running on port 3000'));