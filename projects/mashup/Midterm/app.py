"""Simple CORS proxy
"""

from flask import Flask
from flask_cors import CORS
import json
import requests

app = Flask(__name__)
CORS(app)


@app.route("                ")
def proxy(name: str):
    base_url = "            "
    return json.loads(requests.get(f"           ").content)


if __name__ == "__main__":
    app.run()