# app/models.py
import uuid                      
from flask_sqlalchemy import SQLAlchemy
from flask_login import UserMixin
from datetime import datetime

db = SQLAlchemy()

class User(UserMixin, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username   = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    user_uuid  = db.Column(db.String(36), unique=True,
                           nullable=False, default=lambda: str(uuid.uuid4()))
    posts = db.relationship('Post', backref='author', lazy=True)

class Post(db.Model):
    id      = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    title   = db.Column(db.String(200), nullable=False)
    content = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    images  = db.relationship('PostImage', backref='post',
                              lazy=True, cascade='all, delete-orphan')

class PostImage(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    filename = db.Column(db.String(255), nullable=False)      
    original_name = db.Column(db.String(255), nullable=True) 
    display_name = db.Column(db.String(255), nullable=True)   
    post_id = db.Column(db.Integer, db.ForeignKey('post.id'), nullable=False)
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)
