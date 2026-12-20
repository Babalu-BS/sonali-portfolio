# Colour Beats portfolio

Static website for Colour Beats (Events, Art & Celebrations, Dubai), founded by Sonali.

- `index.html`: the whole site (HTML, CSS and JS in one file, no build step)
- `assets/images/`: photos, max 1920 px wide, WebP or JPG under 300 KB each
- `assets/video/`: only short clips under 10 MB (MP4 with a poster image). Longer videos go on YouTube (Unlisted) or Vimeo and are embedded.
- `staticwebapp.config.json`: Azure Static Web Apps settings

Hosting: Azure Static Web Apps (Free plan). Every push to `main` deploys automatically through the GitHub Action that Azure adds to `.github/workflows/`.
