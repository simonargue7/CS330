# Final Project
# 12/14/2026
# logic.py

from sqlalchemy import select
from .model import *

def get_products(category_id: int | None = None, search: str | None = None) -> list[dict]:
    stmt = select(Item)
    
    if category_id:
        stmt = stmt.where(Item.category_id == category_id)
    if search:
        stmt = stmt.where(Item.name.ilike(f"%{search}%"))
    
    items = db.session.scalars(stmt).all()
    return ItemSchema(many=True).dump(items)

def get_categories() -> list[dict]:
    stmt = select(Category)
    categories = db.session.scalars(stmt).all()
    return CategorySchema(many=True).dump(categories)

def get_item(item_id: int) -> dict:
    item = db.get_or_404(Item, item_id)
    return ItemSchema().dump(item)


def add_to_cart(user_id: int, item_id: int) -> dict:
    existing_order = db.session.scalars(select(Order).filter_by(user_id=user_id, item_id=item_id)).first()

    if existing_order:
        existing_order.count = existing_order.count + 1
    else:
        new_order = Order(user_id=user_id, item_id=item_id, count=1)
        db.session.add(new_order)
    
    db.session.commit()
    return {"success": True, "message": "Item added to cart"}

def get_cart_items(user_id: int) -> list[dict]:
    stmt = select(Order).join(Item).where(Order.user_id == user_id)
    orders = db.session.scalars(stmt).all()
    
    cart = []
    for order in orders:
        cart.append({
            "order_id": order.Orderid,
            "item_id": order.item_id,
            "name": order.item.name,
            "price": order.item.price,
            "image": order.item.itemPicture,
            "count": order.count,
            "total": order.item.price * order.count
        })
    return cart


def update_cart_quantity(user_id: int, order_id: int, new_count: int) -> dict:
    order = db.session.scalars(select(Order).filter_by(Orderid=order_id, user_id=user_id)).first()
    if(not order):
        return {"success": False, "error": "Order not found"}, 404
    
    if(new_count <= 0):
        db.session.delete(order)
    else:
        order.count = new_count
    
    db.session.commit()
    return {"success": True}


def remove_from_cart(user_id: int, order_id: int) -> dict:
    order = db.session.scalars(select(Order).filter_by(Orderid=order_id, user_id=user_id)).first()
    if(not order):
        return {"success": False, "error": "Order not found"}, 404
    db.session.delete(order)
    db.session.commit()
    return {"success": True}


def checkout(user_id: int) -> dict:
    orders = db.session.scalars(select(Order).filter_by(user_id=user_id)).all()
    if(not orders):
        return {"success": False, "error": "Cart is empty"}, 400
    total = sum(o.item.price * o.count for o in orders)
    for o in orders:
        db.session.delete(o)
    db.session.commit()
    return {"success": True, "message": f"Checkout complete. Total: ${total:.2f}"}


def get_wishlist(user_id: int) -> list[dict]:
    ...

