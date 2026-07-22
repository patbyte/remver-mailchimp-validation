const DEFAULT_TIMEOUT_MS = 10_000;

function createCallbackName(cryptoRef = globalThis.crypto) {
  const id = cryptoRef?.randomUUID?.() ?? Math.random().toString(36).slice(2);
  return `mailchimpBusinessEmail_${id.replaceAll("-", "")}`;
}

export function createMailchimpJsonpUrl(actionUrl, fields, callbackName) {
  const url = new URL(actionUrl);

  if (url.protocol !== "https:") {
    throw new TypeError("Mailchimp subscriptions require an HTTPS action URL.");
  }

  url.pathname = url.pathname.replace(/\/post$/, "/post-json");
  url.searchParams.set("c", callbackName);

  for (const [key, value] of fields) {
    url.searchParams.append(key, String(value));
  }

  return url.toString();
}

export function createMailchimpJsonpClient(options = {}) {
  const documentRef = options.documentRef ?? globalThis.document;
  const windowRef = options.windowRef ?? globalThis;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  if (!documentRef?.head || !windowRef) {
    throw new TypeError("A browser document and window are required.");
  }

  return {
    subscribe({ actionUrl, fields }) {
      return new Promise((resolve, reject) => {
        const callbackName = createCallbackName(windowRef.crypto);
        const script = documentRef.createElement("script");
        let settled = false;

        const cleanup = () => {
          delete windowRef[callbackName];
          script.remove();
        };

        const settle = (handler, value) => {
          if (settled) return;
          settled = true;
          windowRef.clearTimeout(timeoutId);
          cleanup();
          handler(value);
        };

        const timeoutId = windowRef.setTimeout(() => {
          settle(reject, new Error("Mailchimp did not respond before the request timed out."));
        }, timeoutMs);

        windowRef[callbackName] = (response) => {
          if (response?.result === "success") {
            settle(resolve, { success: true, message: response.msg ?? "Subscription received." });
            return;
          }

          settle(resolve, {
            success: false,
            message: stripMarkup(response?.msg) || "Mailchimp rejected the subscription."
          });
        };

        script.async = true;
        script.referrerPolicy = "strict-origin-when-cross-origin";
        script.src = createMailchimpJsonpUrl(actionUrl, fields, callbackName);
        script.onerror = () => settle(reject, new Error("Mailchimp could not be reached."));
        documentRef.head.appendChild(script);
      });
    }
  };
}

export function stripMarkup(value) {
  return String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
