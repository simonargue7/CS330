# Final Project
# 12/8/2026
# routes.py

from flask import Blueprint, render_template

main = Blueprint("main", __name__, url_prefix="/")


@main.route("/")
def index():
    return render_template("index.jinja")