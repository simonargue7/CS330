"""
fast jokes api logic

@author:
@version:
"""

from os import abort
import random
from functools import cache

from fastapi import HTTPException
import pyjokes
from pyjokes.exc import CategoryNotFoundError, LanguageNotFoundError

from .config import settings
from .models import Joke


class Joker:
    """
    A layer to retrieve jokes from the pyjokes package

    :raises ValueError: the dataset has not been initialized
    :raises ValueError: the language is invalid
    :raises ValueError: the category is invalid
    :raises ValueError: the joke id is invalid
    :raises ValueError: requested number of jokes is below 0
    """
    jokes = []

    @classmethod
    def init_dataset(cls):
        """
        Initialize the dataset

        Load jokes from the `pyjokes` package into a list of jokes
        """
        cls.jokes = []
        for language in settings.languages:
            for category in settings.categories:
               try:
                cls.jokes.extend(
                        [
                            (Joke(language, category, joke), language, category)
                            for joke in pyjokes.get_jokes(language=language, category=category)
                        ]
                    )
               except:
                   continue


       

    @classmethod
    def get_jokes(cls, language: str = "any", category: str = "any", number: int = 0) -> list[Joke]:
        """Get all jokes in the specified language/category combination

        :param language: language of the joke
        :param category: category of the joke
        :param number: number of jokes to return, 0 to return all
        """
        valid_jokes = []
        if not language in settings.languages and language != "any":
            raise ValueError(f"Language {language} does not exist")
        if not category in settings.categories and category != "any":
            raise ValueError(f"Category {category} does not exist")
        if language == "any" and category == "any":
            valid_jokes = [joke[0] for joke in cls.jokes]
        elif language == "any":
            for joke in cls.jokes:
                if joke[2] == category:
                    valid_jokes.append(joke[0])
        elif category == "any":
            for joke in cls.jokes:
                if joke[1] == language:
                    valid_jokes.append(joke[0])
        else:
            for joke in cls.jokes:
                if joke[1] == language and joke[2] == category:
                    valid_jokes.append(joke[0])

        if not valid_jokes:
            raise ValueError("There are no jokes in the chosen combination of languages and categories")
        return valid_jokes[:number] if number > 0 else valid_jokes

    @classmethod
    @cache
    def get_the_joke(cls, joke_id: int) -> Joke:
        """Get a specific joke by id

        :param joke_id: joke id
        """
        if joke_id >= 0 and joke_id <= 952:
            return cls.jokes[joke_id][0]
        else:
            raise ValueError(f"Joke {joke_id} not found, try an id between 0 and 952")
