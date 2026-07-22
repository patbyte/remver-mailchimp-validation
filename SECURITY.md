# Security policy

## Reporting

Report suspected vulnerabilities privately to the repository owner. Do not open
a public issue containing active exploit details, credentials, or personal data.

## Trust model

- Business-email validation is an input-quality policy, not authentication or
  proof of employment.
- Browser checks are bypassable and must not protect sensitive operations.
- JSONP executes code returned by the configured third-party endpoint.
- Only HTTPS action URLs are accepted, but callers remain responsible for using
  the Mailchimp URL generated for an audience they control.
- Provider errors are rendered as plain text and never inserted as HTML.
- Each request uses a unique callback and removes callback, timer, and script
  state after success, failure, or timeout.

Server-side authorization and verified email ownership remain necessary where
the consequence of accepting an address is material.
