const db = require("../db");
const { validateStoreInput } = require("../utils/storeValidation");

function createStore(req, res) {
    const { error, data } = validateStoreInput(req.body);

    if (error) {
        return res.status(400).json({ error });
    }

    const existing = db
        .prepare("SELECT id FROM stores WHERE user_id = ?")
        .get(req.userId);

    if (existing) {
        return res.status(409).json({ error: "you already have a store" });
    }

    let slug = data.baseSlug;
    let counter = 2;

    while (db.prepare("SELECT id FROM stores WHERE slug = ?").get(slug)) {
        slug = `${data.baseSlug}-${counter}`;
        counter++;
    }

    let result

    try {
        result = db
            .prepare(
                "INSERT INTO stores (user_id, name, slug, whatsapp, description) VALUES (?, ?, ?, ?, ?)"
            )
            .run(req.userId, data.name, slug, data.whatsapp, data.description);
    } catch (err) {
        if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
            return res.status(409).json({ error: "store could not bet created, try again" });
        }

        console.error(err);
        return res.status(500).json({ error: "internal server error" });
    }

    const store = db
        .prepare("SELECT * FROM stores WHERE id = ?")
        .get(result.lastInsertRowid);

    res.status(201).json(store);
}

function getMyStore(req, res) {
    const store = db
        .prepare("SELECT * FROM stores WHERE user_id = ?")
        .get(req.userId);

    if (!store) {
        return res.status(404).json({ error: "you do not have a store yet" });
    }
    res.json(store);
}

function updateStore(req,res) {
    const store = db
        .prepare("SELECT * FROM stores WHERE user_id = ?")
        .get(req.userId);

    if (!store) { 
        return res.status(404).json({ error: "you do not have a store yet" });
    }

    const { error, data } = validateStoreInput(req.body);

    if (error) {
        return res.status(400).json({ error });
    }

    let slug = store.slug;

    if (data.name !== store.name) {
        slug = data.baseSlug;
        let counter = 2;

        while (
            db
                .prepare("SELECT id FROM stores WHERE slug = ? AND id != ?")
                .get(slug, store.id)
        ) {
            slug = `${data.baseSlug}-${counter}`;
            counter++;
        }
    }

    try {
        db.prepare(
            "UPDATE stores SET name = ?, slug = ?, whatsapp = ?, description = ? WHERE id = ?"
        ).run(data.name, slug, data.whatsapp, data.description, store.id);
    } catch (err) {
        if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
            return res.status(409).json({ error: "store could not be updated, try again" });
        }

        console.error(err);
        return res.status(500).json({ error: "internal server error" });
    }

    const updated = db.prepare("SELECT * FROM stores WHERE id = ?").get(store.id);
    res.json(updated);
}

module.exports = { createStore, getMyStore, updateStore };