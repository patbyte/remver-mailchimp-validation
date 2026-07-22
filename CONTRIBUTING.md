# Contributing

Keep the dependency-free core small and separate policy from browser transport.
Behavior changes need focused tests, and changes to a trust boundary need a
corresponding README or security update.

Run before opening a pull request:

```bash
npm test
```

Do not commit real Mailchimp audience identifiers, subscriber data, credentials,
or production form action URLs.
