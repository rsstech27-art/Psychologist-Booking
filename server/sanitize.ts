import sanitizeHtml from "sanitize-html";

/**
 * Strips ALL HTML tags, scripts and dangerous content from plain-text fields.
 * Use for: name, phone, email, message, address, titles, descriptions, etc.
 */
export function sanitizeText(value: unknown): string {
  if (typeof value !== "string") return "";
  const stripped = sanitizeHtml(value, { allowedTags: [], allowedAttributes: {} });
  return stripped.trim();
}

/**
 * Validates that a URL uses only http or https scheme (OWASP A03).
 * Rejects javascript:, data:, vbscript: and other dangerous schemes.
 */
export function sanitizeUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  try {
    const url = new URL(trimmed);
    if (url.protocol === "http:" || url.protocol === "https:") {
      return trimmed;
    }
    return "";
  } catch {
    return "";
  }
}

/**
 * Sanitizes rich-text/HTML content: keeps safe formatting tags, removes scripts
 * and all event attributes.
 * Use for: blog post content.
 */
export function sanitizeRichText(value: unknown): string {
  if (typeof value !== "string") return "";
  return sanitizeHtml(value, {
    allowedTags: [
      "p", "br", "b", "i", "strong", "em", "u", "s",
      "h1", "h2", "h3", "h4", "h5", "h6",
      "ul", "ol", "li", "blockquote", "pre", "code",
      "a", "img",
    ],
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "width", "height"],
    },
    allowedSchemes: ["http", "https"],
    allowedSchemesByTag: {
      a: ["http", "https", "mailto"],
    },
  }).trim();
}

/**
 * Sanitizes a plain object by running sanitizeText on every string field.
 * Optional field-level overrides let you apply sanitizeRichText to specific keys.
 */
export function sanitizeObject<T extends Record<string, unknown>>(
  obj: T,
  richTextFields: (keyof T)[] = []
): T {
  const result = { ...obj } as Record<string, unknown>;
  for (const key of Object.keys(result)) {
    const val = result[key];
    if (typeof val === "string") {
      result[key] = richTextFields.includes(key as keyof T)
        ? sanitizeRichText(val)
        : sanitizeText(val);
    }
  }
  return result as T;
}
