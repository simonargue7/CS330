
from popcorn.forms import EditOrderForm
from popcorn.model import Scout, Sale, Product, SaleItem, ScoutSchema, SaleSchema, ProductSchema
from sqlalchemy import select
from popcorn import db
from datetime import date


def get_scout(scout_id: int) -> dict:
    scout = db.get_or_404(Scout, scout_id)
    return ScoutSchema().dump(scout)


def get_scouts() -> list[dict]:
    stmt = select(Scout)
    scouts = db.session.scalars(stmt).all()
    return ScoutSchema(many=True).dump(scouts)


def get_sales(scout_id: int) -> list[dict]:
    stmt = select(Sale).where(Sale.scout_id == scout_id)
    sales = db.session.scalars(stmt).all()
    results = []
    for sale in sales:
        data = SaleSchema().dump(sale)
        data["quantities"] = {item.product_id: item.quantity for item in sale.items}
        data["total"] = sum(item.quantity * item.unit_price for item in sale.items)
        
        results.append(data)

    return results

def get_orders() -> dict:
    scouts = db.session.scalars(select(Scout)).all()
    orders = {}

    for scout in scouts:
        totals = get_scout_totals(scout.id)

        orders[scout.id] = {
            "sales": get_sales(scout.id),
            "quantities": totals["flavor_totals"],
            "total": totals["grand_total"],
            "item_count": sum(
                item.quantity
                for sale in scout.sales
                for item in sale.items
                if item.product.flavor != "Heroes and Helpers"
            )
        }

    return orders

def get_total_orders() -> dict:
    items = db.session.scalars(select(SaleItem)).all()
    totals = {}

    for item in items:
        totals[item.product_id] = (
            totals.get(item.product_id, 0) + item.quantity
        )

    return totals


def get_products() -> list[dict]:
    stmt = select(Product)
    products = db.session.scalars(stmt).all()
    return ProductSchema(many=True).dump(products)


def get_scout_totals(scout_id: int) -> dict:
    sales = get_sales(scout_id)

    flavor_totals = {}
    grand_total = 0

    for sale in sales:
        grand_total += sale["total"]

        for product_id, quantity in sale["quantities"].items():
            flavor_totals[product_id] = (
                flavor_totals.get(product_id, 0) + quantity
            )

    return {
        "flavor_totals": flavor_totals,
        "grand_total": grand_total
    }

def add_sale(scout_id: int, form_data):
    products = db.session.scalars(select(Product)).all()

    sale_date = date.fromisoformat(form_data.get("date", ""))
    sale = Sale(
        scout_id=scout_id,
        date=sale_date,
        customer_name=form_data["customer_name"],
        customer_phone=form_data["customer_phone"],
        customer_address=form_data["customer_address"],
        payment_method=form_data["payment_method"],
        comment=form_data.get("comment", ""),
        delivered=False
    )

    for product in products:
        quantity = int(form_data.get(f"product_{product.id}", 0))

        if quantity > 0:
            sale.items.append(
                SaleItem(
                    product_id=product.id,
                    quantity=quantity,
                    unit_price=product.price
                )
            )

    db.session.add(sale)
    db.session.commit()

def edit_sales(scout_id: int, form_data):

    stmt = select(Sale).where(Sale.scout_id == scout_id)
    sales = db.session.scalars(stmt).all()

    for sale in sales:
        sale.customer_name = form_data[f"customer_name_{sale.id}"]
        sale.customer_address = form_data[f"customer_address_{sale.id}"]
        sale.comment = form_data.get(f"comment_{sale.id}", "")
        sale.delivered = f"delivered_{sale.id}" in form_data

    db.session.commit()

def edit_order(scout_id: int, form: EditOrderForm) -> None:
    scout = db.get_or_404(Scout, scout_id)

    scout.payment_verified = form.payment_verified.data
    scout.order_delivered = form.order_delivered.data
    scout.kernel_comment = form.kernel_comment.data

    db.session.commit()