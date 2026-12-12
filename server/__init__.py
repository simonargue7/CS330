# Final Project
# 12/12/2026
# __init__.py


import pathlib
import secrets

import dotenv
import requests
from flask import Flask
from flask_login import LoginManager
from flask_marshmallow import Marshmallow
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from oauthlib.oauth2 import WebApplicationClient
from werkzeug.middleware.proxy_fix import ProxyFix #for Render hosting


login_manager = LoginManager()
login_manager.login_view = "auth.login"
db = SQLAlchemy()
mm = Marshmallow()
client = WebApplicationClient("")


def create_app() -> Flask:
    from .auth import auth
    from .model import load_data, Item
    from .routes import main

    app = Flask(__name__)
    
    #Need for render hosting. preemptive to stop crash:
    app.wsgi_app = ProxyFix(app.wsgi_app, x_proto=1, x_host=1)
    CORS(app, supports_credentials=True)


    # Load configuration
    app_dir = pathlib.Path(__file__).parents[1]
    dotenv.load_dotenv(app_dir / pathlib.Path(".flaskenv"))
    app.config.from_prefixed_env()

    #This will still load local .env if it exists, but it will silently fall back to Renders environment variables if not.
    app.config.from_mapping(dotenv.dotenv_values(app_dir / pathlib.Path(".env")))


    # Initialize secret key if necessary
    if not app.config.get("SECRET_KEY"):
        app.config["SECRET_KEY"] = secrets.token_hex()

    # Initialize login subsystem
    login_manager.init_app(app)
    with app.app_context():
        client.client_id = app.config["GOOGLE_CLIENT_ID"]
    GOOGLE_DISCOVERY_URL = "https://accounts.google.com/.well-known/openid-configuration"
    app.config["GOOGLE_CONFIG"] = requests.get(GOOGLE_DISCOVERY_URL).json()

     # Initialize database
    db_file = app_dir / pathlib.Path(f"{app.config['DATABASE']}")  
    app.config["SQLALCHEMY_DATABASE_URI"] = f"sqlite:///{db_file}"
    db.init_app(app)
    
    if not pathlib.Path(db_file).exists():
        with app.app_context():
            db.create_all()
            load_data(app_dir / "products.csv") 
            
    with app.app_context():
        mm.init_app(app)

    # Register routes
    app.register_blueprint(main)
    app.register_blueprint(auth)

    from .seed import seed_database

    @app.cli.command("seed")
    
    def seed():
        db.create_all()

        if db.session.query(Item).first() is None:
            seed_database()
            print("Database populated successfully.")
        else:
            print("Database already populated.")

    return app

# flask run --debug