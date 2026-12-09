# Final Project
# 12/9/2026
# model.py


from flask_login import UserMixin
from marshmallow import fields
from sqlalchemy import ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from . import db, mm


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
        
