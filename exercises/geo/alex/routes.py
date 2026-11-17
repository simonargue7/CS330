#!/usr/bin/env python3
"""
Geography app routes

@author:
@version: 2025.11
"""

from flask import Blueprint, abort, current_app, flash, redirect, render_template, request, url_for
from werkzeug.wrappers import Response

from .retrieval import get_data_from_db

main = Blueprint("main", __name__, url_prefix="/")


@main.route("/")
def world() -> str:
    """Display countries, optionally filtered by a search."""

    search = request.args.get("search", "").strip()

    query = """
        SELECT
            country.name,
            country.official_name,
            city.name AS capital_name,
            country.continental_region,
            country.subregion,
            country.area,
            country.population_2023,
            CASE
                WHEN country.area > 0
                THEN country.population_2023 * 1.0 / country.area
                ELSE NULL
            END AS population_density,
            country.government_system
        FROM country
        LEFT JOIN city ON country.capital = city.id
    """

    if search:
        query += """
            WHERE country.name LIKE ?
               OR country.official_name LIKE ?
        """
        params = (f"%{search}%", f"%{search}%")
    else:
        params = None

    query += " ORDER BY country.name"

    countries = get_data_from_db(query, params)

    return render_template(
        "world.jinja",
        countries=countries,
        search=search
    )

@main.get("/region", defaults={"name": None})
@main.get("/region/<string:name>")
def region(name: str | None) -> str | Response:
    """Display region information"""
    # TODO: Implement this function
    ...
    if name == None:
        name = request.args.get("region")
    
    if name:
        countries = get_data_from_db("""
    SELECT
        country.name,
        country.official_name,
        city.name AS capital_name,
        country.continental_region,
        country.subregion,
        country.area,
        country.population_2023,
        CASE
            WHEN country.area > 0
            THEN country.population_2023 * 1.0 / country.area
            ELSE NULL
        END AS population_density,
        country.government_system
    FROM country
    LEFT JOIN city ON country.capital = city.id
    WHERE country.continental_region = ?
    ORDER BY country.name
""", (name,))
        if not countries:
            abort(404, description=f"Region '{name}' not found")
        return render_template("region.jinja", region=name, countries=countries)
    else:
        return render_template("region.jinja", region=None, countries=[])

@main.get("/subregion", defaults={"name": None})
@main.get("/subregion/<string:name>")
def subregion(name: str | None) -> str | Response:
    """Display subregion information"""
    # TODO: Implement this function
    ...
    if name == None:
        name = request.args.get("subregion")
    
    if name:
        countries = get_data_from_db("""
    SELECT
        country.name,
        country.official_name,
        city.name AS capital_name,
        country.continental_region,
        country.subregion,
        country.area,
        country.population_2023,
        CASE
            WHEN country.area > 0
            THEN country.population_2023 * 1.0 / country.area
            ELSE NULL
        END AS population_density,
        country.government_system
    FROM country
    LEFT JOIN city ON country.capital = city.id
    WHERE country.subregion = ?
    ORDER BY country.name
""", (name,))
        if not countries:
            abort(404, description=f"Subregion '{name}' not found")
        return render_template("subregion.jinja", subregion=name, countries=countries)    
    else:
        return render_template("subregion.jinja", subregion=None, countries=[])


@main.get("/country", defaults={"name": None})
@main.get("/country/<string:name>")
def country(name: str | None) -> str | Response:
    """Display country information"""
    if name == None:
        name = request.args.get("country")
    
    if name:
        country_data = get_data_from_db("SELECT code3, capital FROM country WHERE name = ?", (name,))
        if not country_data:
            abort(404, description=f"Country '{name}' not found")
        code = country_data[0]["code3"]
        capital = country_data[0]["capital"]
        cities = get_data_from_db("""SELECT id, name, admin_region, population FROM city WHERE country_code = ?""", (code,))
        return render_template("country.jinja", country=name, cities=cities, capital=capital)
    return render_template("country.jinja", country=None, cities=[], capital=None)

@main.errorhandler(404)
def not_found(err):
    flash(str(err), "warning")
    return world(), 404