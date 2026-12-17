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
    const slug = slugify(cleanName);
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

    res.status(201).json({
        name: cleanName,
        slug,
        whatsapp: cleanWhatsapp,
        description: cleanDescription,
    });
}

module.exports = { createStore };
