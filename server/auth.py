# Final Project
# 12/10/2026
# auth.py

import datetime
import json

import requests
from flask import Blueprint, current_app, redirect, request, url_for
from flask_login import login_required, login_user, logout_user

from . import client, db, login_manager
from .model import User

auth = Blueprint("auth", __name__, url_prefix="/auth")

### TODO: change to render url
Client_Index_link = "http://127.0.0.1:5500/index.html" #change to render url

@auth.get("/login")
def login():
    """Log in"""
    google_config = current_app.config["GOOGLE_CONFIG"]
    authorization_endpoint = google_config["authorization_endpoint"]

    redirect_uri = url_for("auth.callback", _external=True)

    request_uri = client.prepare_request_uri(
        authorization_endpoint,
        redirect_uri=redirect_uri,
        scope=["openid", "email", "profile"],
    )
    
    return redirect(request_uri)

@auth.route("/login/callback")
def callback():
    """Google callback"""
    google_config = current_app.config["GOOGLE_CONFIG"]
    token_endpoint = google_config["token_endpoint"]
    userinfo_endpoint = google_config["userinfo_endpoint"]

    code = request.args.get("code")

    token_url, headers, body = client.prepare_token_request(
        token_endpoint,
        authorization_response=request.url,
        redirect_url=url_for("auth.callback", _external=True),
        code=code
    )
    
    token_response = requests.post(
        token_url,
        headers=headers,
        data=body,
        auth=(current_app.config["GOOGLE_CLIENT_ID"], current_app.config["GOOGLE_CLIENT_SECRET"]),
    )

    client.parse_request_body_response(token_response.text)

    uri, headers, body = client.add_token(userinfo_endpoint)
    userinfo_response = requests.get(uri, headers=headers, data=body).json()

    if(not userinfo_response.get("email_verified")):
        return "User email not available or not verified by Google.", 400

    users_email = userinfo_response["email"]
    user = db.session.query(User).filter_by(email=users_email).first() # Check if user exists in database

    
    # If they don't exist, create a new user...
    if(not user):
        users_name = userinfo_response.get("name", users_email.split("@")[0])
        users_picture = userinfo_response.get("picture", "") 
        
        user = User(username=users_name, email=users_email, picture=users_picture)
        db.session.add(user)
        db.session.commit()

    login_user(user)
    #return redirect(url_for("main.index"))
    #return redirect(current_app.config.get("CLIENT_URL", "/")) #from .flaskenv! (needs to be changed when deployed)
    #return redirect("http://127.0.0.1:5500/index.html")
    return transfer()


@auth.route("/logout")
@login_required
def logout():
    """Log out"""
    logout_user()
    #return redirect(url_for("main.index"))
    #return redirect("http://127.0.0.1:5500/index.html") #redirect back to main client side HTML
    return transfer()


@auth.route("/transfer")
def transfer():
    #redirect back to main client side HTML
    #return redirect("http://127.0.0.1:5500/index.html") 
    return redirect(Client_Index_link)


@login_manager.user_loader
def load_user(user_id):
    """User loader"""
    return db.session.query(User).filter_by(id=user_id).first()
