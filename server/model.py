# Final Project
# 12/12/2026
# model.py

import csv

from flask_login import UserMixin
from marshmallow import fields
from sqlalchemy import ForeignKey
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship

from . import db, mm


class Base(DeclarativeBase): ...


# SQLAlchemy model
class User(UserMixin, db.Model):
    __tablename__ = "user"
    
    id: Mapped[int] = mapped_column(primary_key=True)
    username: Mapped[str] = mapped_column(nullable=False)
    email: Mapped[str] = mapped_column(unique=True, nullable=False)
    picture: Mapped[str] = mapped_column(nullable=True)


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

class Item(db.Model):
    __tablename__ = "item"
    
    Itemid: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column()
    price: Mapped[int] = mapped_column()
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
        



def load_data(filename: str):
    with open(filename) as f:
        content = csv.DictReader(f)
        try:
            for row in content:
                #Check if category exists, if not create it
                category = Category.query.filter_by(name=row["categoryName"]).first()
                if not category:
                    category = Category(
                        name=row["categoryName"],
                        categoryPicture=row["categoryPicture"],
                        numeberOfResults=0
                    )
                    db.session.add(category)
                    db.session.commit() # Commit to get the Category ID

                item = Item(
                    name=row["name"],
                    price=int(row["price"]),
                    description=row["description"],
                    rating=row["rating"],
                    itemPicture=row["itemPicture"],
                    category_id=category.Categoryid
                )
                db.session.add(item)
            db.session.commit()
            print("Successfully loaded products from CSV!")
        except IntegrityError:
            db.session.rollback()
            print("Data already exists, skipping.")