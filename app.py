"""Main Flask application."""

from flask import Flask

from config import FLASK_SECRET_KEY
from projects.socials import register_socials

from routes.main_routes import register_main_routes
from routes.works_routes import register_works_routes
from routes.spotify_routes import register_spotify_routes


# Initialize Flask application
app = Flask(__name__)
app.secret_key = FLASK_SECRET_KEY


# Register application routes
register_socials(app)
register_main_routes(app)
register_works_routes(app)
register_spotify_routes(app)


# Run application
if __name__ == "__main__":
    app.run(debug=True)