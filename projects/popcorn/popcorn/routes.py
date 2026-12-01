

from flask import Blueprint, redirect, render_template, request, url_for
from popcorn import logic
from popcorn import forms
from popcorn.logic import *

scout = Blueprint("scout", __name__, url_prefix="/scout")
kernel = Blueprint("kernel", __name__, url_prefix="/kernel")
main = Blueprint("main", __name__)

@main.route("/")
def index():
    return redirect(url_for("kernel.overview"))
 
@scout.get("/<int:scout_id>")
def get_orders(scout_id: int):
    totals = logic.get_scout_totals(scout_id)

    return render_template(
        "scout/orders.jinja",
        scout=logic.get_scout(scout_id),
        sales=logic.get_sales(scout_id),
        products=logic.get_products(),
        flavor_totals=totals["flavor_totals"],
        grand_total=totals["grand_total"],
        mode="view"
    )

@scout.route("/<int:scout_id>/add", methods=["GET", "POST"])
def add_sale(scout_id: int):

    if request.method == "POST":
        logic.add_sale(scout_id, request.form)

        return redirect(
            url_for("scout.add_sale", scout_id=scout_id)
        )
    totals = logic.get_scout_totals(scout_id)
    return render_template(
        "scout/orders.jinja",
        scout=logic.get_scout(scout_id),
        sales=logic.get_sales(scout_id),
        products=logic.get_products(),
        flavor_totals=totals["flavor_totals"],
        grand_total=totals["grand_total"],
        mode="add"
    )

@scout.route("/<int:scout_id>/edit", methods=["GET", "POST"])
def edit_sales(scout_id: int):
    if request.method == "POST":
        logic.edit_sales(scout_id, request.form)

        return redirect(
            url_for("scout.get_orders", scout_id=scout_id)
        )
    totals = logic.get_scout_totals(scout_id)
    return render_template(
        "scout/orders.jinja",
        scout=logic.get_scout(scout_id),
        sales=logic.get_sales(scout_id),
        products=logic.get_products(),
        flavor_totals=totals["flavor_totals"],
        grand_total=totals["grand_total"],
        mode="edit"
    )

@kernel.get("/")
def overview():
    scouts = logic.get_scouts()
    orders = logic.get_orders()

    order_forms = {}

    for scout in scouts:
        order_forms[scout["id"]] = forms.EditOrderForm(data=scout)

    return render_template(
        "kernel/overview.jinja",
        scouts=scouts,
        products=logic.get_products(),
        orders=orders,
        totals=logic.get_total_orders(),
        grand_total=sum(order["total"] for order in orders.values()),
        item_count=sum(order["item_count"] for order in orders.values()),
        forms=order_forms
    )

@kernel.post("/<int:scout_id>/edit")
def edit_order(scout_id: int):
    form = EditOrderForm()

    if form.validate_on_submit():
        logic.edit_order(scout_id, form)

    return redirect(url_for("kernel.overview"))