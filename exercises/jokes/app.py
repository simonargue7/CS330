#!/usr/bin/env python3
"""
Serving `pyjokes` via templates

@author:
@version:
"""

import random

import pyjokes
from flask import Flask, abort, render_template, request
from pyjokes.exc import PyjokesError

LANGUAGES = {
    "cs": "CZECH",
    "de": "GERMAN",
    "en": "ENGLISH",
    "es": "SPANISH",
    "eu": "BASQUE",
    "fr": "FRENCH",
    "gl": "GALICIAN",
    "hu": "HUNGARIAN",
    "it": "ITALIAN",
    "lt": "LITHUANIAN",
    "pl": "POLISH",
    "sv": "SWEDISH",
}

CATEGORIES = {
    "all": "ALL",
    "neutral": "NEUTRAL",
    "chuck": "CHUCK NORRIS",
}

NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9]

app = Flask(__name__)


@app.get("/")
def index():
    """Render the template with form"""
    return render_template("base.jinja", languages=LANGUAGES, categories=CATEGORIES, numbers=NUMBERS)


@app.post("/")
def index_jokes():
    """Render the template with jokes"""
    if not request.form:
        abort(418)
    return render_template("jokes.jinja", languages=LANGUAGES, categories=CATEGORIES, numbers=NUMBERS, jokes=get_jokes(**request.form))


def get_jokes(
    language: str = "en",
    category: str = "all",
    number: int = 1,
) -> list[str]:
    """Return a list of jokes"""
    if not language or not category:
        abort(418)
    try:
        jokes = pyjokes.get_jokes(
            language=language,
            category=category
        )
        if str(number) != "all":
            jokes = random.sample(jokes, min(int(number), len(jokes)))
    except PyjokesError:
        jokes = ["No kidding!"]
    return jokes