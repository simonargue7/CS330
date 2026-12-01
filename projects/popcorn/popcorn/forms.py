from flask_wtf import FlaskForm
from wtforms import StringField, DateField, RadioField, BooleanField, IntegerField, FieldList, FormField, Form
from wtforms.validators import DataRequired, Optional, NumberRange, InputRequired
from datetime import date


class NewSaleForm(FlaskForm):
    date = DateField("Date", default=date.today, validators=[DataRequired()])
    customer_name = StringField("Customer Name", validators=[DataRequired()])
    customer_phone = StringField("Phone", validators=[DataRequired()])
    customer_address = StringField("Address", validators=[DataRequired()])
    payment_method = RadioField(
        "Payment Method",
        choices=[("cash", "Cash"), ("check", "Check")],
        validators=[DataRequired()],
    )
    comment = StringField("Comment", validators=[Optional()])
    quantities = FieldList(
        IntegerField(
            validators=[InputRequired(), NumberRange(min=0)], default=0
        )
    )


class EditSaleForm(Form):
    customer_name = StringField("Customer Name", validators=[DataRequired()])
    customer_address = StringField("Address", validators=[DataRequired()])
    comment = StringField("Comment", validators=[Optional()])
    delivered = BooleanField("Delivered")


class EditSalesForm(FlaskForm):
    sales = FieldList(FormField(EditSaleForm))

class EditOrderForm(FlaskForm):
    payment_verified = BooleanField("Payment Verified")
    order_delivered = BooleanField("Order Delivered")
    kernel_comment = StringField("Comment", validators=[Optional()])