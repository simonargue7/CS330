import csv
from sqlalchemy import ForeignKey
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
from popcorn import db, mm
from datetime import date
from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship


class Scout(db.Model):
    __tablename__ = "scout"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))

    payment_verified: Mapped[bool] = mapped_column(default=False)
    order_delivered: Mapped[bool] = mapped_column(default=False)
    kernel_comment: Mapped[str] = mapped_column(default="")

    sales: Mapped[list["Sale"]] = relationship(
        back_populates="scout"
    )


class Sale(db.Model):
    __tablename__ = "sale"

    id: Mapped[int] = mapped_column(primary_key=True)
    scout_id: Mapped[int] = mapped_column(ForeignKey("scout.id"))

    date: Mapped[date]
    customer_name: Mapped[str]
    customer_phone: Mapped[str]
    customer_address: Mapped[str]
    payment_method: Mapped[str]
    comment: Mapped[str] = mapped_column(default="")
    delivered: Mapped[bool] = mapped_column(default=False)

    scout: Mapped["Scout"] = relationship(
        back_populates="sales"
    )

    items: Mapped[list["SaleItem"]] = relationship(
        back_populates="sale"
    )


class Product(db.Model):
    __tablename__ = "product"

    id: Mapped[int] = mapped_column(primary_key=True)
    flavor: Mapped[str] = mapped_column()
    price: Mapped[int] = mapped_column()

    sale_items: Mapped[list["SaleItem"]] = relationship(
        back_populates="product"
    )
    


class SaleItem(db.Model):
    __tablename__ = "sale_item"

    id: Mapped[int] = mapped_column(primary_key=True)
    sale_id: Mapped[int] = mapped_column(ForeignKey("sale.id"))
    product_id: Mapped[int] = mapped_column(ForeignKey("product.id"))

    quantity: Mapped[int]
    unit_price: Mapped[int] = mapped_column()

    sale: Mapped["Sale"] = relationship(
        back_populates="items"
    )

    product: Mapped["Product"] = relationship(
        back_populates="sale_items"
    )

class ScoutSchema(mm.SQLAlchemyAutoSchema):
    class Meta:
        model = Scout
        include_relationships = True


class SaleSchema(mm.SQLAlchemyAutoSchema):
    class Meta:
        model = Sale
        include_relationships = True
        include_fk = True


class ProductSchema(mm.SQLAlchemyAutoSchema):
    class Meta:
        model = Product
        include_relationships = True


class SaleItemSchema(mm.SQLAlchemyAutoSchema):
    class Meta:
        model = SaleItem
        include_relationships = True
        include_fk = True


def add_test_user():
    try:
        test_scout = Scout()
        test_scout.name = "Test Scout"
        test_scout.id = 0
        db.session.add(test_scout)
        db.session.commit()
    except IntegrityError:
        db.session.rollback()

def load_data(csv_file_path: str):
    with open(csv_file_path, newline="") as csvfile:
        reader = csv.DictReader(csvfile)
        try:
            for row in reader:
                product = Product(
                    flavor=row["flavor"],
                    price=int(row["price"]),
                )
                db.session.add(product)
            db.session.commit()
        except IntegrityError:
            db.session.rollback()