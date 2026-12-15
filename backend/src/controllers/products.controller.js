const db = require("../db");

function list(req, res) {
    const products = db.prepare("SELECT * FROM products").all();
    res.json(products);
}

function getById(req, res) {
    const id = Number(req.params.id);
    const product = db.prepare("SELECT * FROM products WHERE id = ?").get(id);

    if (!product) {
        return res.status(404).json({ error: "product not found" });
    }

    res.json(product);
}

function create(req, res) {
    const { name, price, description } = req.body || {};

    if (!name || price === undefined) {
        return res.status(400).json({ error: "name and price are required" });
    }

    const result = db
      .prepare("INSERT INTO products (name, price, description) VALUES (?, ?, ?)")
      .run(name, price, description || "");

    const product = db
      .prepare("SELECT * FROM products WHERE id = ?")
      .get(result.lastInsertRowid);

    res.status(201).json(product);
}

function update(req, res) {
    const id = Number(req.params.id);
    const product = db.prepare("SELECT * FROM products WHERE id = ?").get(id);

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
    const id = Number(req.params.id);
    const result = db.prepare("DELETE FROM products WHERE id = ?").run(id);

    if (result.changes === 0) {
        return res.status(404).json({ error: "product not found" });
    }

    res.status(204).send();
}

module.exports = { list, getById, create, update, remove };