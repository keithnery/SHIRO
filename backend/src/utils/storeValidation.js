const { slugify } = require("./slug");
const { normalizeWhatsapp } = require("./whatsapp");

const NAME_MIN = 2;
const NAME_MAX = 30;
const DESCRIPTION_MAX = 1000;

function validateStoreInput(body) {
    const { name, whatsapp, description } = body || {};

  if (typeof name !== "string" || typeof whatsapp !== "string") {
    return { error: "name and whatsapp are required" };
  }

  const cleanName = name.trim();

  if (cleanName.length < NAME_MIN || cleanName.length > NAME_MAX) {
    return { error: `name must have between ${NAME_MIN} and ${NAME_MAX} characters` };
  }

  const baseSlug = slugify(cleanName);

  if (!baseSlug) {
    return { error: "name must have letters or numbers" };
  }

  const cleanWhatsapp = normalizeWhatsapp(whatsapp);

  if (!cleanWhatsapp) {
    return { error: "whatsapp number looks invalid" };
  }

  let cleanDescription = null;

  if (description) {
    if (typeof description !== "string") {
      return { error: "description must be text" };
    }

    cleanDescription = description.trim() || null;

    if (cleanDescription && cleanDescription.length > DESCRIPTION_MAX) {
      return { error: `description must have at most ${DESCRIPTION_MAX} characters` };
    }
  }

  return {
    data: {
      name: cleanName,
      baseSlug,
      whatsapp: cleanWhatsapp,
      description: cleanDescription,
    },
  };
}

module.exports = { validateStoreInput };