const express = require("express");
const app = express();

const cors = require("cors");
const bcrypt = require("bcryptjs");
const mysql = require("mysql2");

app.use(express.json());
app.use(cors());

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'stock_system'
});

db.connect((err) => {
    if (err) throw err;
    console.log("database connected");
});

// Signup section

app.post('/signup', async (req, res) => {
    const { name, password, email } = req.body;
    try {
        const sql = "INSERT INTO users(name,password,email)VALUES(?,?,?)"
        const hash = await bcrypt.hash(password, 10);
        const values = [name, hash,email]

        db.query(sql, values, (err, result) => {
            if (err) return res.json(err);
            return res.json(result);
        });
    }

    catch (err) {
        console.log(err);
    }
});

// Login section

app.post('/login', async(req, res) => {
    const { email, password } = req.body;
    const sql = "SELECT * FROM users WHERE email=?"
    db.query(sql, [email], async (err, data) => {
        if (err) return res.status(500).json({ Error: 'server error' });
        if (data.length === 0) {
            return res.status(404).json('User Not Found')
        }
        try {
            const user = data[0]
            const match = await bcrypt.compare(password, user.password);

            if (!match) {
                return res.status(401).json('Wrong Password');
            }
            return res.status(200).json('Login success');
        }
        catch (err) {
            console.log(err);
            return res.status.json(err);
        }
    })
})

// stock section
app.post('/stock', (req, res) => {
    const { product_name, quantity, price } = req.body;
    const sql = "INSERT INTO stock(product_name, quantity, price) VALUES (?, ?, ?)";
    db.query(sql, [product_name, quantity, price], (err, result) => {
        if (err) return res.status(500).json(err);
        return res.json(result);
    });
});


app.get('/stock', (req, res) => {
    const sql = "SELECT * FROM stock";
    db.query(sql, (err, data) => {
        if (err) return res.status(500).json(err);
        return res.json(data);
    });
});


app.put('/stock/:id', (req, res) => {
    const { product_name, quantity, price } = req.body;
    const sql = "UPDATE stock SET product_name=?, quantity=?, price=? WHERE id=?";
    db.query(sql, [product_name, quantity, price, req.params.id], (err, result) => {
        if (err) return res.status(500).json(err);
        return res.json(result);
    });
});


app.delete('/stock/:id', (req, res) => {
    const sql = "DELETE FROM stock WHERE id=?";
    db.query(sql, [req.params.id], (err, result) => {
        if (err) return res.status(500).json(err);
        return res.json(result);
    });
});

// stockin section
app.post('/stockin', (req, res) => {
    const { product_id, quantity } = req.body;
    const sql = "INSERT INTO stockin(product_id, quantity) VALUES (?, ?)";
    db.query(sql, [product_id, quantity], (err, result) => {
        if (err) return res.status(500).json(err);

        // also increase stock quantity
        const updateStock = "UPDATE stock SET quantity = quantity + ? WHERE id=?";
        db.query(updateStock, [quantity, product_id]);

        return res.json(result);
    });
});

// UPDATE stockin record
app.put('/stockin/:id', (req, res) => {
    const { product_id, quantity } = req.body;
    const sql = "UPDATE stockin SET product_id=?, quantity=? WHERE id=?";
    db.query(sql, [product_id, quantity, req.params.id], (err, result) => {
        if (err) return res.status(500).json(err);
        return res.json(result);
    });
});

// stockout section
app.post('/stockout', (req, res) => {
    const { product_id, quantity } = req.body;
    const sql = "INSERT INTO stockout(product_id, quantity) VALUES (?, ?)";
    db.query(sql, [product_id, quantity], (err, result) => {
        if (err) return res.status(500).json(err);

        // also reduce stock quantity
        const updateStock = "UPDATE stock SET quantity = quantity - ? WHERE id=?";
        db.query(updateStock, [quantity, product_id]);

        return res.json(result);
    });
});


app.listen(5000, () => {
    console.log("server is running well on port 5000");
});