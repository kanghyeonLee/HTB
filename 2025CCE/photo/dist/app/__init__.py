#app/__init__.py
import os
from flask import Flask
from flask_login import LoginManager
from .config import Config
from .models import db, User
from .auth.views import auth_bp
from .board.views import board_bp
import PIL
from flask import redirect, url_for
import time

login_manager = LoginManager()
login_manager.login_view = 'auth.login'


def create_app():
    app = Flask(__name__, template_folder='../templates', static_folder='../static')
    app.config.from_object(Config)

    db.init_app(app)
    login_manager.init_app(app)

    @login_manager.user_loader
    def load_user(user_id):
        return User.query.get(int(user_id))
    @app.route('/')
    def index():
        return redirect(url_for('board.index'))
    
    app.register_blueprint(auth_bp, url_prefix='/auth')
    app.register_blueprint(board_bp, url_prefix='/board')

    with app.app_context():
        db.create_all()

    return app
