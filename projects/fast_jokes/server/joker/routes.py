"""
fast jokes api routes

@author:
@version: 2026.11
"""

from fastapi import APIRouter, HTTPException

from .logic import Joker

router = APIRouter(prefix="/api/v1/jokes")


@router.get("/{language}/{category}/all")
def get_all_jokes_by_language_and_category(language: str, category: str):
    """Get all jokes in the specified language/category combination

    :param language: language of the joke
    :param category: category of the joke
    """
    try:
        jokes = Joker.get_jokes(language, category, 0)
        return {"jokes": jokes}
    except ValueError:
        raise HTTPException(status_code=404)


@router.get("/{language}/{category}/{number}")
def get_n_jokes_by_language_and_category(language: str, category: str, number: int):
    """Get multiple jokes

    :param language: language of the jokes
    :param category: category of the jokes
    :param number: number of the jokes to return
    """
    try:
        jokes = Joker.get_jokes(language, category, number)
        return {"jokes": jokes}
    except ValueError:
        raise HTTPException(status_code=404)

@router.get("/{joke_id}")
def get_the_joke(joke_id: int):
    """Get a specific joke by id

    :param joke_id: joke id
    """
    try:
        return {"joke": Joker.get_the_joke(joke_id)}
    except ValueError:
        raise HTTPException(status_code=404)
