# Sidhant Pandey — Developer Portfolio V3

A responsive, no-build personal portfolio focused on backend and systems development, with professional details drawn from Sidhant's supplied resume.

## Run locally

```bash
cd ~/projects/Portfolio
python3 -m http.server 5173
```

Open http://localhost:5173. Works in WSL2 Ubuntu and ordinary Windows terminals.

## Contents

- Featured systems project: Forge (C, epoll, Docker, AWS)
- Rust GitHub Bot (Axum, repository matching, confidence scoring)
- Valorant data pipeline (clearly marked in progress)
- Django credit card fraud detection, Flask feedback collector, movie recommender
- Professional experience: Simson Softwares and OpenGenus
- Skills, education, resume, email and LinkedIn links
- Project filtering, accessible mobile navigation, theme switching, copy-email action

## Public resume & privacy

`assets/Sidhant_Pandey_Public_Resume.pdf` is a separate public portfolio copy of the resume that omits the phone number. The original, unmodified resume is **not** included in this website package. Review the public copy and all portfolio text before deploying.

Email and LinkedIn remain visible for recruiter contact.

## Deployment

Publish these files to a public GitHub Pages or other static site repository. The site does not need Node/npm, and no API keys, AWS tokens or credentials are bundled.

## Editing

- `index.html` — portfolio sections, projects, links
- `styles.css` — visual styles (V2 additions are at the bottom)
- `script.js` — theme, menu, filters, clipboard
- `assets/` — favicon and public resume

No analytics or third-party script dependencies. Google Fonts may request fonts from Google's servers; local system-font fallbacks are configured.

## Engineering case studies (V3)

- `projects/forge.html` — source-grounded systems case study: epoll, framing, connection lifecycle, tests, architecture, CI evidence, deployment boundaries.
- `projects/rust-github-bot.html` — source-grounded backend case study: ranking, confidence, rejection of ambiguous results, Axum API, tests, and limitations.
- `case-studies.css` — shared responsive layout and architecture diagrams.

Forge validation evidence: [audit](https://github.com/siddy-stack/Forge/actions/runs/51968039083) and [deployment](https://github.com/siddy-stack/Forge/actions/runs/51968039175), both green at the December 26, 2026 main-branch commit. Rust scheduled dependency audit was failing as of December 21, 2026; do not advertise it as passing.

### Publishing with GitHub Pages

Create a **new public** GitHub repository named `siddy-stack.github.io`, or make an existing dedicated portfolio repository public after reviewing it. Add this directory's contents at the repository root (not the directory itself). In **Settings → Pages**, select **Deploy from a branch**, branch `main`, folder `/ (root)`. The intended website address for the special username repository is `https://siddy-stack.github.io/` after GitHub finishes deployment. Publishing has **not** been verified until the address responds with the updated pages.

### WSL2 deployment

Extract the ZIP to your existing `~/projects/Portfolio` directory after backing it up. Then: `git init`, `git branch -M main`, `git remote add origin git@github.com:siddy-stack/siddy-stack.github.io.git`, `git add .`, `git commit -m "feat: publish portfolio with Forge and Rust case studies"`, `git push -u origin main`. Use HTTPS for the remote if SSH is not configured.

**Security:** This is a static site only. Never commit AWS credentials, management tokens, SSH keys, internal hostnames or the private dashboard URL. The public resume excludes the phone number.

### Optional one-command publisher (WSL2)

After reviewing the site and public resume, install and sign in to GitHub CLI (`sudo apt install gh && gh auth login`). Then run `bash publish-pages.sh` from this directory. The script confirms your GitHub username, asks you to type `PUBLISH`, creates or reuses the dedicated **public** `siddy-stack.github.io` repository, commits only an explicit allowlist of website files, pushes to `main`, and attempts to enable Pages from the root. It stops rather than pushing to a different existing origin.
