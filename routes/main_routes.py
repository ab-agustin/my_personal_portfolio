
from flask import render_template


def register_main_routes(app):

    @app.route("/")
    def index():
        return render_template("index.html")

    @app.route("/profile")
    def profile():
        return render_template("profile.html")

    @app.route("/works")
    def works():
        return render_template("works.html")
