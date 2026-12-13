# Final Project
# 12/10/2026
# routes.py

from flask import Blueprint, render_template, jsonify, request
from flask_login import current_user
from .logic import *


main = Blueprint("main", __name__, url_prefix="/")


@main.route("/")
def index():
    return render_template("index.jinja")


@main.route("/api/me")
def get_user():
    if(current_user.is_authenticated):
        return jsonify({
            "authenticated": True,
            "username": current_user.username,
            "email": current_user.email,
            "picture": current_user.picture
        })
    else:
        return jsonify({"authenticated": False})

@main.route("/api/products")
def products():
    category_id = request.args.get("category_id", type=int)

    return jsonify(get_products(category_id))


@main.route("/api/categories")
def categories():
    return jsonify(get_categories())