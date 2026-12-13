# Final Project
# 12/13/2026
# routes.py

from flask import Blueprint, render_template, jsonify, request
from flask_login import current_user, login_required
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

@main.get("/product/<int:item_id>")
def get_product(item_id: int):
    item = get_item(item_id)
    return render_template(
        "item.jinja",
        item=item,
        name=item["name"],
        price=item["price"],
        description=item["description"],
        rating=item["rating"],
        image=item["itemPicture"],
        category=item["category"]
    )
    
@main.route("/api/cart", methods=["POST"])
@login_required
def add_to_cart_route():
    data = request.get_json()
    
    if((not data) or ("item_id" not in data)):
        return jsonify({"error": "Missing item_id"}), 400 # <-- Error handling (Requirement 6!)
        
    item_id = data["item_id"]
   
    result = add_to_cart(current_user.id, item_id)  # Call logic function
    
    return jsonify(result), 200
    
    
@main.app_errorhandler(404)
def not_found_error(error):
    return render_template("404.jinja"), 404
