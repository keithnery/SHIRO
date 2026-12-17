function normalizeWhatsapp(input) {
    if (typeof input !== "string") return null;
    const digits = input.replace(/\D/g, "");
    if (digits.length < 8 || digits.length > 15) return null;
    return digits;
}

module.exports = { normalizeWhatsapp };