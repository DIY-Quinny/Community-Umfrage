# Community-Umfrage

Static German survey about art, its creation and the role of AI.

The questionnaire is published with GitHub Pages. Valid responses are sent over HTTPS to the private response service at `https://quintus-stierstorfer.de/umfrage-api/responses`.

## Local preview

Serve the `public/` directory with any static web server. For example:

```bash
npx serve public
```

## Deployment

The GitHub Actions workflow publishes only `public/`. Repository settings must use GitHub Actions as the Pages source.
