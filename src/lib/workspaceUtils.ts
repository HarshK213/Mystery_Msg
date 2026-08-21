import crypto from "crypto";

// Turn a workspace name into a url-safe slug, e.g. "Acme Product Team" -> "acme-product-team"
export const slugify = (name: string): string =>
  name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50);

// Random url-safe token used for slugs (uniqueness suffix) and invite codes
export const randomToken = (bytes = 8): string =>
  crypto.randomBytes(bytes).toString("base64url");
