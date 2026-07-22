const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const DEFAULT_FREE_EMAIL_DOMAINS = Object.freeze([
  "aol.com",
  "gmail.com",
  "gmx.com",
  "gmx.net",
  "hotmail.com",
  "icloud.com",
  "live.com",
  "mail.com",
  "outlook.com",
  "proton.me",
  "protonmail.com",
  "yahoo.com",
  "yandex.com",
  "zoho.com"
]);

export function getEmailDomain(email) {
  if (typeof email !== "string") return null;

  const normalized = email.trim().toLowerCase();
  if (!EMAIL_PATTERN.test(normalized)) return null;

  return normalized.slice(normalized.lastIndexOf("@") + 1);
}

export function validateBusinessEmail(email, options = {}) {
  const domain = getEmailDomain(email);

  if (!domain) {
    return {
      valid: false,
      code: "INVALID_EMAIL",
      message: "Enter a valid email address.",
      domain: null
    };
  }

  const blockedDomains = new Set(
    (options.blockedDomains ?? DEFAULT_FREE_EMAIL_DOMAINS).map((value) =>
      String(value).trim().toLowerCase()
    )
  );

  if (blockedDomains.has(domain)) {
    return {
      valid: false,
      code: "FREE_EMAIL_DOMAIN",
      message: "Use your business email address instead of a free email provider.",
      domain
    };
  }

  return {
    valid: true,
    code: "VALID",
    message: "Email address accepted.",
    domain
  };
}
