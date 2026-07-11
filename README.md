# VitaIntel

AI-driven early breast cancer detection — Egyptian healthtech project (R&D / regulatory-navigation stage).

## Running locally

```bash
pip install -r requirements.txt
cp .env.example .env   # fill in real SMTP values if you want the contact form to send email
python app.py
```

Visit http://127.0.0.1:5000

## Production

```bash
gunicorn app:app
```

## Structure

- `app.py` — Flask app: routes, contact form handling, security headers
- `templates/base.html` — shared layout (nav, footer, head) used by every page
- `templates/index.html`, `about.html` — main pages
- `templates/service_detail.html`, `portfolio_detail.html`, `blog_post.html` — generic templates driven by `data/*.json`
- `data/services.json`, `data/portfolios.json`, `data/blogs.json` — content for the dynamic pages above
- `static/css/main.css` — shared design system (variables, header/nav, footer, buttons)
- `static/js/main.js` — shared behavior (nav toggle, scroll effects, AOS init)
- `static/js/home.js` — homepage-only interactivity (hero typing effect, modals, filters, contact form)

## Content note

Percentage/accuracy figures across the site are framed as benchmarks from published third-party research (cited where a source link exists), not as VitaIntel's own validated results, since the project has not yet completed clinical validation or regulatory clearance. Please keep new content consistent with that framing until real results exist.
