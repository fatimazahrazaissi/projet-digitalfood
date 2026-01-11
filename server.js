// server.js
const express = require('express');
const mysql = require('mysql2/promise');
const bodyParser = require('body-parser');
const app = express();
const port = 3000;

app.use(express.static('public')); // dossier pour HTML/CSS/JS/images
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Connexion MySQL
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '20052005', // change selon ton mot de passe
    database: 'food_db'
};

// API pour récupérer les plats
app.get('/api/dishes', async (req, res) => {
    try {
        const connection = await mysql.createConnection(dbConfig);
        const [dishes] = await connection.execute('SELECT * FROM dishes');
        await connection.end();
        res.json(dishes);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// API pour confirmer la commande
app.post('/api/confirm-order', async (req, res) => {
    try {
        const { nom, prenom, tel, adresse, total_amount, cart_data } = req.body;
        const cart = JSON.parse(cart_data);
        const connection = await mysql.createConnection(dbConfig);
        const date_commande = new Date().toISOString().slice(0, 19).replace('T', ' ');

        // Insérer dans COMMANDE
        const [result] = await connection.execute(
            'INSERT INTO COMMANDE (nom_client, prenom_client, tel, date, adresse, montant_total) VALUES (?, ?, ?, ?, ?, ?)',
            [nom, prenom, tel, date_commande, adresse, total_amount]
        );
        const id_commande = result.insertId;

        // Insérer dans ContenirDans
        const items = Object.keys(cart).map(id_plat => [id_commande, id_plat, cart[id_plat].qty]);
        if (items.length > 0) {
            await connection.query('INSERT INTO ContenirDans (id_commande, id_plat, quantité) VALUES ?', [items]);
        }

        await connection.end();
        res.json({ success: true, message: 'Commande validée avec succès !' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

app.listen(port, () => console.log(`Serveur lancé : http://localhost:${port}`));
