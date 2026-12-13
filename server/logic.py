# Final Project
# 12/5/2026
# logic.py
from sqlalchemy import select
from .model import *

def get_products(category_id: int | None = None) -> list[dict]:
    if category_id:
        stmt = select(Item).where(Item.category_id == category_id)
    else:
        stmt = select(Item)
    items = db.session.scalars(stmt).all()
    return ItemSchema(many=True).dump(items)

def get_categories() -> list[dict]:
    stmt = select(Category)
    categories = db.session.scalars(stmt).all()
    return CategorySchema(many=True).dump(categories)

def get_item(item_id: int) -> dict:
    scout = db.get_or_404(Item, item_id)
    return ItemSchema().dump(scout)