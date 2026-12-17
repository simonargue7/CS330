# Final Project
# 12/14/2026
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
            "picture": current_user.picture,
            "wishlist": current_user.wishlist
        })
    else:
        return jsonify({"authenticated": False})


@main.route("/api/products")
def products():
    category_id = request.args.get("category_id", type=int)
    search = request.args.get("search", type=str)
    
    # Server-side validation
    if search is not None:
        search = search.strip()
        if len(search) < 2:
            return jsonify({"error": "Search term must be at least 2 characters"}), 400
        if len(search) > 50:
            return jsonify({"error": "Search term too long (max 50 characters)"}), 400
    
    return jsonify(get_products(category_id, search))


@main.get("/api/wishlist")
def get_wishlist():
    if not current_user.is_authenticated:
        return jsonify([])

    items = db.session.scalars(
        db.select(Item).where(Item.Itemid.in_(current_user.wishlist))
    ).all()

    return jsonify(ItemSchema().dump(items, many=True))


@main.post("/api/wishlist/add/<int:item_id>")
@login_required
def add_to_wishlist(item_id: int):
    db.get_or_404(Item, item_id)

    if item_id not in current_user.wishlist:
        current_user.wishlist.append(item_id)
        db.session.commit()

    return jsonify({"success": True})


@main.delete("/api/wishlist/remove/<int:item_id>")
@login_required
def remove_from_wishlist(item_id: int):
    if item_id in current_user.wishlist:
        current_user.wishlist.remove(item_id)
        db.session.commit()

    return jsonify({"success": True})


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
    
    
@main.route("/api/cart", methods=["GET", "POST"])
@login_required
def cart_api():
    if(request.method == "POST"):
        data = request.get_json()
        if((not data) or ("item_id" not in data)):
            return jsonify({"error": "Missing item_id"}), 400
        result = add_to_cart(current_user.id, data["item_id"])
        return jsonify(result), 200
    else:
        # If it's a GET request, return the cart items
        return jsonify(get_cart_items(current_user.id))


@main.route("/api/cart/<int:order_id>", methods=["PUT", "DELETE"])
@login_required
def update_or_remove_cart(order_id: int):
    if(request.method == "DELETE"):
        result = remove_from_cart(current_user.id, order_id)
        if isinstance(result, tuple):
            return jsonify(result[0]), result[1]
        return jsonify(result)
    
    data = request.get_json()
    if((not data) or ("count" not in data or data["count"] < 0)):
        return jsonify({"error": "Invalid count"}), 400
    
    result = update_cart_quantity(current_user.id, order_id, data["count"])
    if isinstance(result, tuple):
        return jsonify(result[0]), result[1]
    return jsonify(result)


@main.route("/api/checkout", methods=["POST"])
@login_required
def checkout_route():
    result = checkout(current_user.id)
    if isinstance(result, tuple):
        return jsonify(result[0]), result[1]
    return jsonify(result)

    
@main.app_errorhandler(404)
def not_found_error(error):
    return render_template("404.jinja"), 404
