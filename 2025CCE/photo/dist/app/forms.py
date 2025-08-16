# app/forms.py
from flask_wtf import FlaskForm
from wtforms import StringField, PasswordField, TextAreaField, FileField, SubmitField, MultipleFileField
from wtforms.validators import DataRequired, Length, EqualTo, Regexp

class RegisterForm(FlaskForm):
    username = StringField('아이디', validators=[DataRequired(), Length(3, 80)])
    password = PasswordField('비밀번호', validators=[DataRequired(), Length(6, 128)])
    confirm = PasswordField('비밀번호 확인', validators=[DataRequired(), EqualTo('password')])
    submit = SubmitField('회원가입')

class LoginForm(FlaskForm):
    username = StringField('아이디', validators=[DataRequired()])
    password = PasswordField('비밀번호', validators=[DataRequired()])
    submit = SubmitField('로그인')

class PostForm(FlaskForm):
    title = StringField('제목', validators=[DataRequired()])
    content = TextAreaField('내용', validators=[DataRequired()])
    images = MultipleFileField('이미지 파일')
    submit = SubmitField('등록')
