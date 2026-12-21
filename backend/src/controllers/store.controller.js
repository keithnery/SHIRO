const db = require("../db");
const { slugify } = require("../utils/slug");
const { normalizeWhatsapp } = require("../utils/whatsapp");
const NAME_MIN = 2;
const NAME_MAX = 30;
const DESCRIPTION_MAX = 1000;

function createStore(req, res) {
    const { name, whatsapp, description } = req.body || {};
    if (typeof name !== "string" || typeof whatsapp !== "string") {
        return res.status(400).json({ error: "name and whatsapp are required" });
    }
    const cleanName = name.trim();
    if (cleanName.length < NAME_MIN || cleanName.length > NAME_MAX) {
        return res.status(400).json({
            error: `name must have between ${NAME_MIN} and ${NAME_MAX} characters`,
        });
    }
    let slug = slugify(cleanName);
    if (!slug) {
        return res.status(400).json({ error: "name must have letters or numbers" });
    }
    const cleanWhatsapp = normalizeWhatsapp(whatsapp);

    if (!cleanWhatsapp) {
        return res.status(400).json({ error: "whatsapp number looks invalid" });
    }
    let cleanDescription = null;
    if (description) {
        if (typeof description !== "string") {
            return res.status(400).json({ error: "description must be text" });
        }
        cleanDescription = description.trim()
        if (cleanDescription && cleanDescription.length > DESCRIPTION_MAX) {
            return res.status(400).json({ 
                error: `description must have at most ${DESCRIPTION_MAX} characters`, 
            });
        }
    }

    const existing = db
        .prepare("SELECT id FROM stores WHERE user_id = ?")
        .get(req.userId);
    if(existing) {
        return res.status(409).json({ error: "you already have a store" });
    }
    const baseSlug = slug;
    let counter = 2;
    while (db.prepare("SELECT id FROM stores WHERE slug = ?").get(slug)) {
        slug = `${baseSlug}-${counter}`;
        counter++;
    }
    let result;
    try {
        result = db
            .prepare(
                "INSERT INTO stores (user_id, name, slug, whatsapp, description) VALUES (?, ?, ?, ?, ?)"
            )
            .run(req.userId, cleanName, slug, cleanWhatsapp, cleanDescription);
        } catch (err) {
            if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
                return res.status(409).json({ error: "store could not be created, try again"});
            }

            console.error(err);
            return res.status(500).json({ error: "internal server error "});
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

    res.json(store);
}

module.exports = { createStore, getMyStore, updateStore };