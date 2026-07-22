import { validateBusinessEmail } from "./email-policy.js";
import { createMailchimpJsonpClient } from "./mailchimp-jsonp.js";

export function enhanceMailchimpForm(form, options = {}) {
  if (!(form instanceof HTMLFormElement)) {
    throw new TypeError("enhanceMailchimpForm requires an HTML form element.");
  }

  const emailField = form.querySelector('input[type="email"], input[name="EMAIL"]');
  if (!(emailField instanceof HTMLInputElement)) {
    throw new TypeError("The form must contain an email input.");
  }

  const client = options.client ?? createMailchimpJsonpClient(options);
  const status = getOrCreateStatus(form);

  const onSubmit = async (event) => {
    event.preventDefault();
    status.textContent = "";
    status.dataset.state = "idle";

    if (!form.reportValidity()) return;

    const result = validateBusinessEmail(emailField.value, options);
    if (!result.valid) {
      emailField.setAttribute("aria-invalid", "true");
      status.dataset.state = "error";
      status.textContent = result.message;
      emailField.focus();
      return;
    }

    emailField.removeAttribute("aria-invalid");
    setSubmitting(form, true);
    status.dataset.state = "loading";
    status.textContent = options.loadingMessage ?? "Submitting…";

    try {
      const response = await client.subscribe({
        actionUrl: form.action,
        fields: new FormData(form).entries()
      });

      status.dataset.state = response.success ? "success" : "error";
      status.textContent = response.message;
      if (response.success) form.reset();
    } catch (error) {
      status.dataset.state = "error";
      status.textContent = error instanceof Error ? error.message : "Subscription failed.";
    } finally {
      setSubmitting(form, false);
    }
  };

  form.addEventListener("submit", onSubmit);
  return () => form.removeEventListener("submit", onSubmit);
}

function getOrCreateStatus(form) {
  const existing = form.querySelector("[data-mailchimp-status]");
  if (existing) return existing;

  const status = document.createElement("p");
  status.dataset.mailchimpStatus = "";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  form.appendChild(status);
  return status;
}

function setSubmitting(form, submitting) {
  form.setAttribute("aria-busy", String(submitting));
  for (const button of form.querySelectorAll('button[type="submit"], input[type="submit"]')) {
    button.disabled = submitting;
  }
}
