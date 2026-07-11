import json
import os
import re
import smtplib
from email.mime.text import MIMEText

from flask import Flask, render_template, request, jsonify, redirect, url_for, abort
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

with open(os.path.join(BASE_DIR, "data", "services.json"), encoding="utf-8") as f:
    SERVICES = json.load(f)
with open(os.path.join(BASE_DIR, "data", "portfolios.json"), encoding="utf-8") as f:
    PORTFOLIOS = json.load(f)
with open(os.path.join(BASE_DIR, "data", "blogs.json"), encoding="utf-8") as f:
    BLOGS = json.load(f)

EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


@app.after_request
def add_security_headers(response):
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "SAMEORIGIN"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
    return response


# ---------------------------------------------------------------
# Core pages
# ---------------------------------------------------------------
@app.route("/")
def index():
    return render_template("index.html")


@app.route("/about")
def about():
    return render_template("about.html")


@app.route("/privacy")
def privacy():
    return render_template("privacy.html")


@app.route("/terms")
def terms():
    return render_template("terms.html")


# ---------------------------------------------------------------
# Dynamic content pages (replace the old duplicated static pages)
# ---------------------------------------------------------------
@app.route("/services/<slug>")
def service_detail(slug):
    svc = SERVICES.get(slug)
    if not svc:
        abort(404)
    return render_template("service_detail.html", svc=svc, slug=slug)


@app.route("/portfolio/<slug>")
def portfolio_detail(slug):
    item = PORTFOLIOS.get(slug)
    if not item:
        abort(404)
    return render_template("portfolio_detail.html", item=item, slug=slug)


@app.route("/blog/<slug>")
def blog_post(slug):
    post = BLOGS.get(slug)
    if not post:
        abort(404)
    return render_template("blog_post.html", post=post, slug=slug)


# ---------------------------------------------------------------
# Backward-compatible redirects for the old static page URLs,
# in case they're linked anywhere externally (LinkedIn posts, etc.)
# ---------------------------------------------------------------
_OLD_SERVICE_REDIRECTS = {
    "genomic_ai": "genomic-ai",
    "diagnostic_imaging": "diagnostic-imaging",
    "computational_biology": "computational-biology",
}
_OLD_PORTFOLIO_REDIRECTS = {
    "cancer_detection": "cancer-detection",
    "genomic_risk": "genomic-risk",
    "ai_history": "ai-history",
    "precision_oncology": "precision-oncology",
    "single_cell_sequencing": "single-cell-sequencing",
    "ai_trials": "ai-clinical-trials",
}
_OLD_BLOG_REDIRECTS = {
    "ai_healthcare": "ai-healthcare",
    "genomics_ml": "genomics-ml",
    "comp_bio": "comp-bio",
    "precision_med": "precision-med",
    "clinical_trials": "clinical-trials",
}

for _old, _slug in _OLD_SERVICE_REDIRECTS.items():
    app.add_url_rule(
        f"/{_old}", endpoint=_old,
        view_func=lambda slug=_slug: redirect(url_for("service_detail", slug=slug), code=301),
    )
for _old, _slug in _OLD_PORTFOLIO_REDIRECTS.items():
    app.add_url_rule(
        f"/{_old}", endpoint=_old,
        view_func=lambda slug=_slug: redirect(url_for("portfolio_detail", slug=slug), code=301),
    )
for _old, _slug in _OLD_BLOG_REDIRECTS.items():
    app.add_url_rule(
        f"/{_old}", endpoint=_old,
        view_func=lambda slug=_slug: redirect(url_for("blog_post", slug=slug), code=301),
    )


# ---------------------------------------------------------------
# Contact form
# ---------------------------------------------------------------
@app.route("/submit_contact", methods=["POST"])
def submit_contact():
    name = (request.form.get("name") or "").strip()
    email = (request.form.get("email") or "").strip()
    message = (request.form.get("message") or "").strip()
    honeypot = request.form.get("website", "")

    if honeypot:
        # Bot filled the hidden field — silently pretend success.
        return jsonify({"message": "Message sent successfully."}), 200

    if len(name) < 2:
        return jsonify({"error": "Please enter a valid name."}), 400
    if not EMAIL_RE.match(email):
        return jsonify({"error": "Please enter a valid email."}), 400
    if len(message) < 10:
        return jsonify({"error": "Please enter a message (min 10 characters)."}), 400

    smtp_host = os.environ.get("EMAIL_HOST")
    smtp_user = os.environ.get("EMAIL_ADDRESS")
    smtp_pass = os.environ.get("EMAIL_PASSWORD")
    smtp_port = int(os.environ.get("EMAIL_PORT", 587))
    contact_to = os.environ.get("CONTACT_TO", smtp_user or "info@vitaintel.tech")

    if smtp_host and smtp_user and smtp_pass:
        try:
            body = f"Name: {name}\nEmail: {email}\n\n{message}"
            msg = MIMEText(body)
            msg["Subject"] = "New VitaIntel contact form submission"
            msg["From"] = smtp_user
            msg["To"] = contact_to
            with smtplib.SMTP(smtp_host, smtp_port) as server:
                server.starttls()
                server.login(smtp_user, smtp_pass)
                server.sendmail(smtp_user, [contact_to], msg.as_string())
        except Exception:
            return jsonify({"error": "Could not send message right now. Please try again later."}), 500
    else:
        # No SMTP configured (e.g. local dev) — log instead of failing silently.
        app.logger.info("Contact form submission (no SMTP configured): %s <%s>: %s", name, email, message)

    return jsonify({"message": "Message sent successfully. We'll get back to you soon."}), 200


@app.errorhandler(404)
def not_found(e):
    return render_template("404.html"), 404


if __name__ == "__main__":
    app.run(debug=os.environ.get("FLASK_DEBUG", "0") == "1")
