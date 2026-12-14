# Final Project
# 12/13/2026
# model.py

import csv

from flask_login import UserMixin
from marshmallow import fields
from sqlalchemy import ForeignKey, JSON
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
import requests
from sqlalchemy.ext.mutable import MutableList

from . import db, mm


class Base(DeclarativeBase): ...


# SQLAlchemy model
class User(UserMixin, db.Model):
    __tablename__ = "user"
    
    id: Mapped[int] = mapped_column(primary_key=True)
    username: Mapped[str] = mapped_column(nullable=False)
    email: Mapped[str] = mapped_column(unique=True, nullable=False)
    picture: Mapped[str] = mapped_column(nullable=True)
    wishlist: Mapped[list[int]] = mapped_column(
        MutableList.as_mutable(JSON),
        default=list,
        nullable=False
    )


class ItemList(db.Model):
    __tablename__ = "itemList"
    
    ItemListid: Mapped[int] = mapped_column(primary_key=True)
    numberOfItems: Mapped[int] = mapped_column()
    totalCost: Mapped[int] = mapped_column()
    
    order_id: Mapped[int] = mapped_column(ForeignKey("order.Orderid"))
    order: Mapped["Order"] = relationship("Order")

class Order(db.Model):
    __tablename__ = "order"
    
    Orderid: Mapped[int] = mapped_column(primary_key=True)
    count: Mapped[int] = mapped_column()
    
    item_id: Mapped[int] = mapped_column(ForeignKey("item.Itemid"))
    item: Mapped["Item"] = relationship("Item")
    
    user_id: Mapped[int] = mapped_column(ForeignKey("user.id"))
    user: Mapped["User"] = relationship("User")

class Item(db.Model):
    __tablename__ = "item"
    
    Itemid: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column()
    price: Mapped[float] = mapped_column()
    description: Mapped[str] = mapped_column()
    rating: Mapped[str] = mapped_column()
    itemPicture: Mapped[str] = mapped_column()
    
    category_id: Mapped[int] = mapped_column(ForeignKey("category.Categoryid"))
    category: Mapped["Category"] = relationship("Category", back_populates="items")

class Category(db.Model):
    __tablename__ = "category"
    
    Categoryid: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column()
    categoryPicture: Mapped[str] = mapped_column()
    numeberOfResults: Mapped[int] = mapped_column()
    items: Mapped[list["Item"]] = relationship("Item", back_populates="category")



# Marshmallow schema
class UserSchema(mm.SQLAlchemyAutoSchema):
    """User schema"""

    class Meta:
        """Metadata"""

        model = User
        include_relationships = True
        
class ItemSchema(mm.SQLAlchemyAutoSchema):
    """Item schema"""

    class Meta:
        """Metadata"""

        model = Item
        include_relationships = True
        include_fk = True

class CategorySchema(mm.SQLAlchemyAutoSchema):
    """Category schema"""

    class Meta:
        """Metadata"""

        model = Category
        include_relationships = True
        include_fk = True


def create_database():
    response = requests.get(
        "https://dummyjson.com/products?limit=0",
        timeout=30
    )
    response.raise_for_status()

    products = response.json()["products"]

    categories = {} #Beauty, Home & Living, Groceries, Electronics, Fashion, Automotive

    for product in products:
        category_name = product["category"]

        if category_name in {"beauty", "fragrances", "skin-care"}:
            category_name = "Beauty"

        elif category_name in {"furniture", "home-decoration", "kitchen-accessories"}:
            category_name = "Home & Living"

        elif category_name in {"tablets", "smartphones", "mobile-accessories", "laptops"}:
            category_name = "Electronics"

        elif category_name in {"motorcycle", "vehicle"}:
            category_name = "Automotive"

        elif category_name in {"groceries"}:
            category_name = "Groceries"

        elif category_name in {
            "tops",
            "womens-bags",
            "womens-dresses",
            "womens-jewellery",
            "womens-shoes",
            "womens-watches",
            "mens-shirts",
            "mens-shoes",
            "mens-watches",
            "sunglasses"
        }:
            category_name = "Fashion"

        else:
            continue


        if category_name not in categories:
            category = Category(
                name=category_name,
                categoryPicture=product["thumbnail"],
                numeberOfResults=0
            )

            db.session.add(category)
            categories[category_name] = category

        category = categories[category_name]

        item = Item(
            Itemid=product["id"],
            name=product["title"],
            price=product["price"],
            description=product["description"],
            rating=product["rating"],
            itemPicture=product["thumbnail"],
            category=category
        )

        db.session.add(item)
        category.numeberOfResults += 1

    db.session.commit()