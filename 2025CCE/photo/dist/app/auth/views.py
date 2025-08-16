# app/auth/views.py
from flask import render_template, redirect, url_for, flash, request
from werkzeug.security import generate_password_hash, check_password_hash
from flask_login import login_user, logout_user, login_required, current_user
from . import auth_bp
from ..models import User, db
from ..forms import RegisterForm, LoginForm

@auth_bp.route('/register', methods=['GET', 'POST'])
def register():
    form = RegisterForm()
    if form.validate_on_submit():
        user = User(username=form.username.data,
                    password_hash=generate_password_hash(form.password.data))
        db.session.add(user)
        try:
            db.session.commit()
            flash('회원가입이 완료되었습니다. 로그인 해주세요.', 'success')
            return redirect(url_for('auth.login'))
        except:
            db.session.rollback()
            flash('이미 사용 중인 아이디입니다.', 'error')
            form = RegisterForm()
    return render_template('auth/register.html', form=form)  

@auth_bp.route('/login', methods=['GET', 'POST'])
def login():
    # GET 요청 시 새로운 폼 인스턴스 생성 (입력값 초기화)
    if request.method == 'GET':
        form = LoginForm()
    else:
        form = LoginForm()
        if form.validate_on_submit():
            user = User.query.filter_by(username=form.username.data).first()
            if user and check_password_hash(user.password_hash, form.password.data):
                login_user(user)
                return redirect(url_for('board.index'))
            flash('아이디 또는 비밀번호가 올바르지 않습니다.', 'error')
            # 로그인 실패 시 폼 초기화
            form = LoginForm()
    
    return render_template('auth/login.html', form=form)

@auth_bp.route('/logout')
@login_required
def logout():
    logout_user()
    return redirect(url_for('auth.login'))
