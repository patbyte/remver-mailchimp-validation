# Mailchimp Business Email Validator

A dependency-free JavaScript library for applying a business-email policy to
Mailchimp signup forms, with accessible feedback and an isolated JSONP transport.

## Why this exists

Embedded marketing forms often need to reject common free-email providers while
preserving Mailchimp's hosted subscription flow. Copy-pasted validation scripts
usually combine policy, DOM updates, and network behavior in one callback. That
makes failures difficult to test and can leave global callbacks or script nodes
behind.

This package separates those concerns:

```text
email policy → accessible form adapter → isolated Mailchimp JSONP client
```

## Features

- Normalized, configurable business-email policy
- Structured validation results instead of boolean-only responses
- Accessible `aria-live`, focus, busy, and disabled states
- Collision-safe JSONP callbacks with timeout and cleanup
- HTTPS-only subscription endpoints
- Provider messages converted to plain text
- Dependency-free ESM build
- Node test suite and GitHub Actions CI

## Use the email policy

```js
import { validateBusinessEmail } from "mailchimp-business-email-validator";

const result = validateBusinessEmail("person@acme.dev");

if (!result.valid) {
  console.log(result.code, result.message);
}
```

Supply your own blocked-domain policy when the default list does not match your
market:

```js
validateBusinessEmail("person@example.com", {
  blockedDomains: ["example.com", "personal.example"]
});
```

## Enhance a Mailchimp form

```html
<form
  id="newsletter"
  action="https://example.us1.list-manage.com/subscribe/post?u=...&id=..."
>
  <label for="work-email">Work email</label>
  <input id="work-email" name="EMAIL" type="email" required>
  <button type="submit">Subscribe</button>
</form>

<script type="module">
  import { enhanceMailchimpForm } from "./src/index.js";

  const disconnect = enhanceMailchimpForm(
    document.querySelector("#newsletter")
  );

  // Call disconnect() if the form is removed by a client-side router.
</script>
```

The adapter creates a polite live region when one is not already present and
returns a cleanup function that removes its submit listener.

## Run locally

Node.js 20 or newer is required for development.

```bash
npm test
```

Serve the repository with any static server and open `demo/index.html` to try the
policy without submitting data to Mailchimp.

## Design notes

The email policy is pure and can be used on the server. Browser integration is
kept in a separate adapter, while provider-specific JSONP behavior lives behind
one client interface. Tests cover normalization, custom policy, URL generation,
provider message handling, successful cleanup, and timeout cleanup.

## Security and product limits

Blocking a domain in the browser does not prove employment, company ownership,
or email deliverability. Client-side checks can be bypassed. Enforce important
eligibility rules on a trusted server and verify ownership through an email
confirmation workflow.

JSONP executes JavaScript returned by the configured endpoint. Use only the HTTPS
Mailchimp action URL from your own audience form. See [SECURITY.md](SECURITY.md)
for the full trust model.

## License

[MIT](LICENSE)
