# Final Project
# 12/12/2026
# seed.py

# This file seeds the database with products. 

import requests
from .model import db, Item, Category


def seed_database():
    response = requests.get(
        "https://dummyjson.com/products?limit=0",
        timeout=30
    )
    response.raise_for_status()

    products = response.json()["products"]

    categories = {}

    for product in products:
        category_name = product["category"]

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