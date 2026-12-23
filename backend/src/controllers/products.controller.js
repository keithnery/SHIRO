const db = require("../db");

function findMyStore(userId) {
    return db.prepare("SELECT id FROM stores WHERE user_id = ?").get(userId);
}

function list(req, res) {
    const store = findMyStore(req.userId);
    if (!store) {
        return res.status(404).json({ error: "you do not have a store yet"});
    }

    const products = db
        .prepare("SELECT * FROM products WHERE store_id = ?")
        .all(store.id);
    
    res.json(products);
}

function getById(req, res) {
    const store = findMyStore(req.userId);
    if(!store) {
        return res.status(404).json({ error: "you do not have a store yet" })
    }

    const id = Number(req.params.id);
    const product = db.prepare("SELECT * FROM products WHERE id = ? AND store_id = ? ").get(id, store.id);

    if (!product) {
        return res.status(404).json({ error: "product not found" });
    }

    res.json(product);
}

function create(req, res) {
    const store = findMyStore(req.userId);
    if(!store) {
        return res.status(404).json({ error: "you do not have a store yet" });
    }
    
    const { name, price, description } = req.body || {};
    if (!name || price === undefined) {
        return res.status(400).json({ error: "name and price are required" });
    }

    const result = db
      .prepare("INSERT INTO products (store_id, name, price, description) VALUES (?, ?, ?, ?)")
      .run(store.id, name, price, description || "");

    const product = db
      .prepare("SELECT * FROM products WHERE id = ?")
      .get(result.lastInsertRowid);

    res.status(201).json(product);
}

function update(req, res) {
    const store = findMyStore(req.userId);
    if (!store) {
        return res.status(404).json({ error: "you do not have a store yet" })
    }

    const id = Number(req.params.id);
    const product = db.prepare("SELECT * FROM products WHERE id = ? AND store_id = ?").get(id, store.id);
    if (!product) {
        return res.status(404).json({ error: "product not found" });
    }

    const { name, price, description } = req.body || {};

    const newName = name !== undefined ? name : product.name;
    const newPrice = price !== undefined ? price : product.price;
    const newDescription= description !== undefined ? description : product.description;

    db.prepare(
        "UPDATE products SET name = ?, price = ?, description = ? WHERE id = ?"
    ).run(newName, newPrice, newDescription, id);

    const updated = db.prepare("SELECT * FROM products WHERE id = ?").get(id);
    res.json(updated);
}

function remove(req, res) {
    const store = findMyStore(req.userId);
    if(!store) {
        return res.status(404).json({ error: "you do not have a store yet" })
    }
    const id = Number(req.params.id);
    const result = db.prepare("DELETE FROM products WHERE id = ? AND store_id = ?").run(id, store.id);
    if (result.changes === 0) {
        return res.status(404).json({ error: "product not found" });
    }

    res.status(204).send();
}

module.exports = { list, getById, create, update, remove };