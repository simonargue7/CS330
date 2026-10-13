"""Simple CORS proxy
"""

from flask import Flask
from flask_cors import CORS
import json
import requests

app = Flask(__name__)
CORS(app)


@app.route("/api/fruit/<string:name>")
def proxy(name: str):
    base_url = "https://www.fruityvice.com/api/fruit/"
    return json.loads(requests.get(f"{base_url}{name}").content)


if __name__ == "__main__":
    app.run()