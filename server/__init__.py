# Final Project
# 12/14/2026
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
    from .model import Item, create_database
    from .routes import main

    app = Flask(__name__)
    
    #Need for render hosting. preemptive to stop crash:
    app.wsgi_app = ProxyFix(app.wsgi_app, x_proto=1, x_host=1)
    CORS(app, supports_credentials=True)


    # Load configuration
    app_dir = pathlib.Path(__file__).parents[1]
    dotenv.load_dotenv(app_dir / pathlib.Path(".flaskenv"))
    app.config.from_prefixed_env()
    #test cookies on render
    #print("SAMESITE:", app.config.get("SESSION_COOKIE_SAMESITE"))
    #print("SECURE:", app.config.get("SESSION_COOKIE_SECURE"))
    app.config.update(
        SESSION_COOKIE_SAMESITE="None",
        SESSION_COOKIE_SECURE=True
    )



    #This will still load local .env if it exists, but will silently fall back to Renders environment variables if not.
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
            
    with app.app_context():
        db.create_all()
        mm.init_app(app)
        
        if db.session.query(Item).first() is None:
            print("Database is empty. Fetching products from API...")
            create_database()
            print("Database populated successfully!")

    # Register routes
    app.register_blueprint(main)
    app.register_blueprint(auth)

    from .model import create_database

    @app.cli.command("create_database") #flask --app server create_database
    
    def database():
        db.create_all()

        if db.session.query(Item).first() is None:
            create_database()
            print("Database populated successfully.")
        else:
            print("Database already populated.")

    return app

# flask run --debug