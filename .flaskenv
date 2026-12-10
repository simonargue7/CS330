FLASK_APP = "server"
FLASK_DATA_FILE = ""
FLASK_RUN_HOST=""
FLASK_RUN_CERT=""
FLASK_RUN_KEY=""
FLASK_DATABASE="database.db"
#will need to be changed when on render!
CLIENT_URL="http://127.0.0.1:5500/index.html"


SESSION_COOKIE_SAMESITE="Lax"
SESSION_COOKIE_SECURE=False

#python -c import secrets; print(secrets.token_hex(32))
FLASK_SECRET_KEY="86bdac517a30a36e92cf9d81e9f266cf4dbb2e9c3c431bb168aeef02b14599b6" 
FLASK_GOOGLE_CLIENT_ID="180703282447-ml98uvghojvlfh8k9rq1225vc71ek5ig.apps.googleusercontent.com"
FLASK_GOOGLE_CLIENT_SECRET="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"

OAUTHLIB_INSECURE_TRANSPORT=1
