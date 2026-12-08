#!/usr/bin/env python3
"""
PandAuth authentication

@author:
@version: 2025.12
"""

import datetime
import json
import secrets

import requests
from flask import Blueprint, current_app, redirect, request, url_for, abort
from flask_login import login_required, login_user, logout_user

from . import client, db, login_manager
from .models import User

auth = Blueprint("auth", __name__, url_prefix="/auth")


@auth.get("/login")
def login():
    """Log in"""

    authorization_endpoint = current_app.config["GOOGLE_CONFIG"][
        "authorization_endpoint"
    ]

    request_uri = client.prepare_request_uri(
        authorization_endpoint,
        redirect_uri=url_for("auth.callback", _external=True),
        scope=["openid", "email", "profile"]
    )

    return redirect(request_uri)


@auth.route("/login/callback")
def callback():
    """Google callback"""

    code = request.args.get("code")
    if not code:
        abort(400)

    token_endpoint = current_app.config["GOOGLE_CONFIG"][
        "token_endpoint"
    ]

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
        auth=(
            current_app.config["GOOGLE_CLIENT_ID"],
            current_app.config["GOOGLE_CLIENT_SECRET"]
        ),
        timeout=10
    )

    token_response.raise_for_status()

    client.parse_request_body_response(
        json.dumps(token_response.json())
    )

    userinfo_endpoint = current_app.config["GOOGLE_CONFIG"][
        "userinfo_endpoint"
    ]

    uri, headers, body = client.add_token(userinfo_endpoint)

    userinfo_response = requests.get(
        uri, headers=headers, data=body, timeout=10
    )

    userinfo_response.raise_for_status()
    userinfo = userinfo_response.json()

    if not userinfo.get("email_verified"):
        return "Email not verified", 400

    user_id = userinfo["sub"]
    name = userinfo["given_name"]
    email = userinfo["email"]
    picture = userinfo.get("picture", "")

    user = db.session.get(User, user_id)

    if user is None:
        user = User(
            id=user_id,
            name=name,
            email=email,
            picture=picture
        )

        db.session.add(user)
        db.session.commit()

    login_user(user)

    return redirect(url_for("main.index"))


@auth.route("/logout")
@login_required
def logout():
    """Log out"""
    logout_user()
    return redirect(url_for("main.index"))


@login_manager.user_loader
def load_user(user_id):
    """User loader"""
    return db.session.query(User).filter_by(id=user_id).first()
