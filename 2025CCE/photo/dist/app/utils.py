# app/utils.py 
import os
import uuid
import io
import base64
import logging
from flask import current_app
from werkzeug.utils import secure_filename
from PIL import Image, ImageMath

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}
ALLOWED_MIME_TYPES = {
    'image/png', 'image/jpeg', 'image/jpg', 
    'image/gif'
}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB

def allowed_file(filename):
    if not filename or '.' not in filename:
        return False
    ext = filename.rsplit('.', 1)[1].lower()
    return ext in ALLOWED_EXTENSIONS

def validate_file(file_storage):
    if not file_storage or not file_storage.filename:
        return False, "파일이 선택되지 않았습니다."
    filename = secure_filename(file_storage.filename)
    if not filename:
        return False, "유효하지 않은 파일명입니다."

    if '.' in filename:
        ext = filename.rsplit('.', 1)[1].lower()
        if ext not in ALLOWED_EXTENSIONS:
            return False, f"허용되지 않는 확장자입니다. ({', '.join(ALLOWED_EXTENSIONS)}만 허용)"
    try:
        file_storage.seek(0)  
        file_data = file_storage.read()
        file_size = len(file_data)
        file_storage.seek(0)
        
        if file_size > MAX_FILE_SIZE:
            return False, "파일 크기가 너무 큽니다. (최대 10MB)"
        
        if file_size == 0:
            return False, "빈 파일은 업로드할 수 없습니다."
            
    except Exception as e:
        return False, f"파일 검증 중 오류가 발생했습니다: {str(e)}"
    
    return True, "유효한 파일입니다."

def get_user_upload_folder(user_uuid):
    """사용자별 업로드 폴더 경로 반환"""
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    user_folder = os.path.join(base_dir, 'static', 'uploads', 'board', user_uuid)
    os.makedirs(user_folder, exist_ok=True)
    return user_folder

def save_file_for_user(file_storage, user_uuid):
    is_valid, message = validate_file(file_storage)
    filename = file_storage.filename
    if not is_valid:
        raise ValueError(message)

    if '.' in filename:
        ext = filename.rsplit('.', 1)[1].lower()
        filename = f"{uuid.uuid4().hex}.{ext}"
    
    user_folder = get_user_upload_folder(user_uuid)
    file_path = os.path.join(user_folder, filename)
    
    try:
        file_storage.save(file_path)
        if not os.path.exists(file_path) or os.path.getsize(file_path) == 0:
            raise ValueError("파일이 올바르게 저장되지 않았습니다.")
            
    except Exception as e:
        if os.path.exists(file_path):
            os.remove(file_path)
        raise ValueError(f"파일 저장 실패: {str(e)}")
    
    return filename

def delete_user_file(filename, user_uuid):
    if not filename:
        return 
    try:
        user_folder = get_user_upload_folder(user_uuid)
        file_path = os.path.join(user_folder, filename)
        if os.path.exists(file_path):
            os.remove(file_path)
    except Exception:
        pass

def save_pil_image_for_user(pil_image, user_uuid, original_filename=None):

    user_folder = get_user_upload_folder(user_uuid)
    ext = 'png'
    if pil_image.mode == 'I':
        ext = 'png'
    elif ext in ['jpg', 'jpeg'] and pil_image.mode != 'RGB':
        pil_image = pil_image.convert('RGB')
    
    unique_filename = f"{uuid.uuid4().hex}.{ext}"
    file_path = os.path.join(user_folder, unique_filename)

    try:
        pil_image.save(file_path)
    except Exception as e:
        raise ValueError(f"PIL Image 저장 실패: {str(e)}")
    
    return unique_filename

def get_user_file_url(filename, user_uuid):
    if not filename:
        return None
    return f"/board/uploads/{user_uuid}/{filename}"

def get_processed_images(filenames, user_uuid):
    upload_folder = get_user_upload_folder(user_uuid)
    images = []
    for fname in filenames:
        file_path = os.path.join(upload_folder, fname)
        try:
            img = Image.open(file_path).convert('RGB')
            images.append(img)
        except IOError as e:
            logging.error(f"Error opening image file {file_path}: {e}")
            continue

    if not images:
        return []

    return images
