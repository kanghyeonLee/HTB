# app/board/views.py

from flask import (
    render_template, redirect, url_for, request, flash,
    send_from_directory, abort
)
from flask_login import login_required, current_user
from . import board_bp
from ..models import db, User, Post, PostImage
from ..forms import PostForm
from ..utils import get_user_upload_folder, save_file_for_user, delete_user_file, save_pil_image_for_user


from .. import image_processor as ip
from werkzeug.utils import secure_filename
import os, logging, traceback, io, zipfile, shutil, json
import time
from PIL import Image

def get_user_by_uuid(user_uuid):
    return User.query.filter_by(user_uuid=user_uuid).first_or_404()
def get_user_post(user_uuid, post_id):
    user = get_user_by_uuid(user_uuid)
    post = Post.query.filter_by(id=post_id, user_id=user.id).first_or_404()
    return user, post
def check_user(user):
    if current_user.id != user.id:
        abort(403)
        
@board_bp.route("/")
def index():
    if not current_user.is_authenticated:
        return redirect(url_for('auth.login'))
    return redirect(url_for('board.user_board', user_uuid=current_user.user_uuid))

@board_bp.route("/<user_uuid>")
def user_board(user_uuid):
    user = get_user_by_uuid(user_uuid)
    posts = Post.query.filter_by(user_id=user.id).order_by(Post.id.desc()).all()
    return render_template('board/index.html', user=user, posts=posts)

@board_bp.route("/<user_uuid>/create", methods=['GET', 'POST'])
@login_required
def create_post(user_uuid):
    user = get_user_by_uuid(user_uuid)
    check_user(user)
    
    form = PostForm()
    if form.validate_on_submit():
        saved_names = []
        if form.images.data:
            for file in form.images.data:
                if file and file.filename:
                    try:
                        saved = save_file_for_user(file, user_uuid)
                        saved_names.append(saved)
                    except ValueError as e:
                        flash(f"파일 업로드 실패: {str(e)}", "error")
                        return render_template('board/create.html', form=form)
        post = Post(
            user_id=current_user.id,
            title=form.title.data,
            content=form.content.data
        )
        
        try:
            db.session.add(post)
            db.session.flush()

            for filename in saved_names:
                post_image = PostImage(filename=filename, post_id=post.id)
                db.session.add(post_image)
            
            db.session.commit()
            flash("게시글이 등록되었습니다.", "success")
            return redirect(url_for('board.user_board', user_uuid=user_uuid))
            
        except Exception as e:
            db.session.rollback()
            for name in saved_names:
                delete_user_file(name, user_uuid)
            flash("게시글 등록 중 오류가 발생했습니다.", "error")
            return render_template('board/create.html', form=form)
    
    return render_template('board/create.html', form=form)

@board_bp.route("/<user_uuid>/<int:post_id>")
def post_detail(user_uuid, post_id):
    """게시글 상세보기"""
    user, post = get_user_post(user_uuid, post_id)
    varnames = [chr(ord('a') + i) for i in range(len(post.images))]
    
    return render_template('board/detail.html', post=post, user=user, varnames=varnames)

@board_bp.route('/<user_uuid>/edit/<int:post_id>', methods=['GET', 'POST'])
@login_required
def edit_post(user_uuid, post_id):
    user, post = get_user_post(user_uuid, post_id)
    check_user(user)
    
    form = PostForm(obj=post)
    if form.validate_on_submit():
        deleted_filenames = request.form.get('deleted_images', '').split(',')
        for filename in deleted_filenames:
            if filename:
                img_to_delete = PostImage.query.filter_by(post_id=post.id, filename=filename).first()
                if img_to_delete:
                    delete_user_file(filename, user_uuid)
                    db.session.delete(img_to_delete)

        if form.images.data:
            for file in form.images.data:
                if file and file.filename:
                    try:
                        saved_filename = save_file_for_user(file, user_uuid)
                        new_image = PostImage(filename=saved_filename, post_id=post.id)
                        db.session.add(new_image)
                    except ValueError as e:
                        flash(f"파일 업로드 실패: {str(e)}", "error")
                        db.session.rollback()
                        return render_template('board/edit.html', form=form, post=post, user=user)
        
        post.title = form.title.data
        post.content = form.content.data
        
        try:
            db.session.commit()
            flash("게시글이 성공적으로 수정되었습니다.", "success")
            return redirect(url_for('board.post_detail', user_uuid=user_uuid, post_id=post.id))
        except Exception as e:
            db.session.rollback()
            flash(f"게시글 수정 중 오류가 발생했습니다: {str(e)}", "error")
    
    return render_template('board/edit.html', form=form, post=post, user=user)

@board_bp.route('/<user_uuid>/delete/<int:post_id>', methods=['POST'])
@login_required
def delete_post(user_uuid, post_id):
    """게시글 삭제"""
    user, post = get_user_post(user_uuid, post_id)
    check_user(user)

    for img in post.images:
        delete_user_file(img.filename, user_uuid)
    
    try:
        db.session.delete(post)
        db.session.commit()
        flash("게시글이 삭제되었습니다.", "success")
    except Exception as e:
        db.session.rollback()
        flash("게시글 삭제 중 오류가 발생했습니다.", "error")
    
    return redirect(url_for('board.user_board', user_uuid=user_uuid))

@board_bp.route('/uploads/<user_uuid>/<filename>')
def user_uploads(user_uuid, filename):
    """사용자별 파일 서빙"""
    if not filename or '..' in filename or '/' in filename or '\\' in filename:
        abort(404)
    user = get_user_by_uuid(user_uuid)
    user_folder = get_user_upload_folder(user_uuid)
    file_path = os.path.join(user_folder, filename)
    if not os.path.exists(file_path):
        abort(404)
    try:
        response = send_from_directory(user_folder, filename)
        response.headers['X-Content-Type-Options'] = 'nosniff'
        response.headers['Content-Disposition'] = 'inline'
        response.headers['Cache-Control'] = 'public, max-age=31536000'
        return response
    except Exception:
        abort(404)

@board_bp.route('/<user_uuid>/editor/<int:post_id>', methods=['GET'])
@login_required
def image_editor(user_uuid, post_id):
    user, post = get_user_post(user_uuid, post_id)
    check_user(user)

    if not post.images:
        flash("편집할 이미지가 없습니다.", "error")
        return redirect(url_for('board.post_detail', user_uuid=user_uuid, post_id=post_id))
    return render_template('board/image_editor.html', post=post, user=user)

@board_bp.route('/<user_uuid>/transform/<int:post_id>', methods=['POST'])
@login_required
def transform_image(user_uuid, post_id):
    user, post = get_user_post(user_uuid, post_id)
    check_user(user)

    print(f"DEBUG: Upload folder = {get_user_upload_folder(user_uuid)}")

    filenames = request.form.getlist('filenames')
    transform_name = request.form.get('transform_name', 'grayscale')
    expression = request.form.get('expression')
    print(f"DEBUG: expression = {expression}")

    if not filenames:
        flash("최소 한 장의 이미지를 선택해주세요.", "error")
        return redirect(url_for('board.image_editor', user_uuid=user_uuid, post_id=post_id))

    try:
        options = {}
        if transform_name == 'custom_formula':
            options['expression'] = expression
        
            auto_variables = {}
            for i, fname in enumerate(filenames):
                var_name = chr(ord('a') + i) 
                auto_variables[var_name] = fname
            options['variables'] = auto_variables

        if transform_name == 'brightness':
            try:
                factor = float(request.form.get('brightness_factor', 1.5))
                options['factor'] = factor
            except (ValueError, TypeError):
                flash("유효한 밝기 값을 입력해주세요.", "error")
                return redirect(url_for('board.image_editor', user_uuid=user_uuid, post_id=post_id))

        elif transform_name == 'rotate':
            try:
                angle = int(request.form.get('rotate_angle', 90))
                if angle not in [90, 180, 270]:
                    raise ValueError("유효한 회전 각도를 선택해주세요 (90, 180, 270). ")
                options['angle'] = angle
            except (ValueError, TypeError):
                flash("유효한 회전 각도를 선택해주세요 (90, 180, 270).", "error")
                return redirect(url_for('board.image_editor', user_uuid=user_uuid, post_id=post_id))

        transformed_images = ip.apply_transform(transform_name, filenames, user_uuid, options)
        print(f"DEBUG: transformed_images = {transformed_images}")

        if not transformed_images:
            flash("이미지 변환에 실패했습니다.", "error")
            return redirect(url_for('board.image_editor', user_uuid=user_uuid, post_id=post_id))

        saved_transformed_filenames = []
        for img in transformed_images:
            if not isinstance(img, Image.Image):
                saved_transformed_filenames.append('uploads/Error.png')
                continue
            try:
                original_filename_for_ext = filenames[0] if filenames else None
                saved_filename = save_pil_image_for_user(img, user_uuid, original_filename_for_ext)
                saved_transformed_filenames.append(saved_filename)
            except ValueError as e:
                flash(f"변환된 이미지 저장 실패: {str(e)}", "error")
                return redirect(url_for('board.image_editor', user_uuid=user_uuid, post_id=post_id))

        return render_template(
            'board/transform_preview.html',
            user=user,
            post=post,
            transformed_image_filenames=saved_transformed_filenames,
            original_filenames=filenames,
            transform_name=transform_name,
            expression=expression
        )

    except ValueError as e:
        logging.error(f"이미지 처리 중 오류: {e}\n{traceback.format_exc()}")
        flash(f"오류가 발생했습니다: {str(e)}", "error")
        return redirect(url_for('board.image_editor', user_uuid=user_uuid, post_id=post_id))

@board_bp.route('/download_processed_image/<filename>')
@login_required
def download_processed_image(filename):
    user_uuid = current_user.user_uuid
    user_folder = get_user_upload_folder(user_uuid)

    if not filename or '..' in filename or '/' in filename or '\\' in filename:
        abort(404)

    file_path = os.path.join(user_folder, filename)
    if not os.path.exists(file_path):
        abort(404)

    try:
        return send_from_directory(user_folder, filename, as_attachment=True, download_name=filename)
    except Exception:
        abort(404)
