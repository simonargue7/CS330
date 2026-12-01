import pathlib

import dotenv
from flask import Flask
from flask_marshmallow import Marshmallow
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()
mm = Marshmallow()


def create_app() -> Flask:
    from popcorn.model import add_test_user, load_data
    from popcorn.routes import scout, kernel, main

    this_app = Flask(__name__)

    app_dir = pathlib.Path(__file__).parent

    dotenv.load_dotenv(app_dir / ".flaskenv")
    this_app.config.from_prefixed_env()

    db_file = app_dir / f"{this_app.config['DATA_FILE']}.sqlite3"
    csv_file = app_dir.parent / f"{this_app.config['DATA_FILE']}.csv"

    this_app.config["SQLALCHEMY_DATABASE_URI"] = f"sqlite:///{db_file}"

    db.init_app(this_app)
    mm.init_app(this_app)

    with this_app.app_context():
        if not db_file.exists():
            db.create_all()
            load_data(csv_file)
            add_test_user()

    this_app.register_blueprint(scout)
    this_app.register_blueprint(kernel)
    this_app.register_blueprint(main)

    return this_app