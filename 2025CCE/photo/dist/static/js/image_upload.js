// /static/js/image_upload.js (Stable Fix)
document.addEventListener('DOMContentLoaded', function() {
    const fileInput = document.getElementById('fileInput');
    const fileText = document.getElementById('fileText');
    const uploadArea = document.querySelector('.file-upload-area');
    const previewArea = document.getElementById('previewArea');
    const form = fileInput.closest('form');

    const isEditMode = document.body.classList.contains('edit-page');
    const deletedImagesInput = document.getElementById('deleted_images');

    let selectedFiles = []; // 새로 추가할 파일 목록 (File 객체 배열)
    let deletedImageNames = []; // 삭제할 기존 이미지 파일명

    // --- UI 업데이트 함수 ---
    function updateFileText() {
        const newFileCount = selectedFiles.filter(f => !f.is_deleted).length;
        if (newFileCount > 0) {
            const fileNames = selectedFiles.filter(f => !f.is_deleted).map(f => f.name).join(', ');
            fileText.textContent = '선택된 파일: ' + fileNames;
            fileText.classList.add('has-file');
        } else {
            const initialText = isEditMode ? `현재 이미지: ${document.querySelectorAll('.existing-image-wrapper:not([style*="display: none"])').length}장` : '🖼️ 변환할 사진을 선택하세요';
            fileText.textContent = initialText;
            fileText.classList.remove('has-file');
        }
    }

    function renderPreviews() {
        previewArea.innerHTML = '';
        selectedFiles.forEach((file, index) => {
            if (file.is_deleted) return; // 삭제 플래그가 있으면 렌더링 안함

            const wrapper = document.createElement('div');
            wrapper.style.cssText = `position: relative; display: inline-block; margin: 5px;`;

            const img = document.createElement('img');
            img.style.cssText = `width: 100px; height: 100px; object-fit: cover; border-radius: 6px; border: 2px solid #50fa7b;`;
            const reader = new FileReader();
            reader.onload = e => img.src = e.target.result;
            reader.readAsDataURL(file);

            const xBtn = document.createElement('button');
            xBtn.type = 'button';
            xBtn.textContent = '×';
            xBtn.title = '이 파일 제거';
            xBtn.style.cssText = `position: absolute; top: 2px; right: 2px; width: 22px; height: 22px; border-radius: 50%; border: none; background: rgba(0,0,0,0.7); color: white; cursor: pointer; font-weight: bold; line-height: 20px; font-size: 14px; z-index: 10;`;
            
            xBtn.addEventListener('click', () => {
                file.is_deleted = true; // 삭제하는 대신 플래그 설정
                wrapper.style.display = 'none'; // 화면에서 숨김
                updateFileText(); // 파일명 텍스트 업데이트
            });

            wrapper.appendChild(img);
            wrapper.appendChild(xBtn);
            previewArea.appendChild(wrapper);
        });
    }

    // --- 이벤트 핸들러 ---
    function handleFileSelection(incomingFiles) {
        const newFiles = Array.from(incomingFiles);
        newFiles.forEach(file => {
            if (!selectedFiles.some(f => f.name === file.name && f.size === file.size)) {
                selectedFiles.push(file);
            }
        });
        renderPreviews();
        updateFileText();
    }

    // --- 초기화 및 폼 제출 처리 ---
    if (fileInput) {
        uploadArea.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', (e) => {
            // 파일 선택 시, 기존 파일 목록을 유지하기 위해 input의 파일은 비워두고 JS 배열로만 관리
            handleFileSelection(e.target.files);
            fileInput.value = ''; // input을 비워서 동일한 파일 다시 선택 가능하게 함
        });

        // 드래그 앤 드롭
        uploadArea.addEventListener('dragover', (e) => { e.preventDefault(); uploadArea.classList.add('dragover'); });
        uploadArea.addEventListener('dragleave', (e) => { e.preventDefault(); uploadArea.classList.remove('dragover'); });
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            handleFileSelection(e.dataTransfer.files);
        });
    }

    if (isEditMode) {
        document.querySelectorAll('.remove-existing-image-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const wrapper = btn.closest('.existing-image-wrapper');
                const filename = wrapper.dataset.filename;
                wrapper.style.display = 'none';
                if (!deletedImageNames.includes(filename)) {
                    deletedImageNames.push(filename);
                }
                deletedImagesInput.value = deletedImageNames.join(',');
                updateFileText();
            });
        });
    }
    
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault(); // 기본 폼 제출을 막음

            const formData = new FormData(form);
            formData.delete('images'); // 기존 input의 images 필드 제거

            // 살아남은 새 파일들을 FormData에 추가
            selectedFiles.forEach(file => {
                if (!file.is_deleted) {
                    formData.append('images', file);
                }
            });

            // 유효성 검사 (수정 모드)
            if (isEditMode) {
                const remainingCount = document.querySelectorAll('.existing-image-wrapper:not([style*="display: none"])').length;
                if (remainingCount === 0 && formData.getAll('images').length === 0) {
                    alert('최소 한 장의 이미지가 필요합니다.');
                    return; // 제출 중단
                }
            }
            
            // FormData를 서버로 전송 (fetch API 사용)
            fetch(form.action, {
                method: form.method,
                body: formData,
                headers: {
                    // CSRF 토큰이 있다면 헤더에 추가 (Flask-WTF 예시)
                    'X-CSRFToken': form.querySelector('[name=csrf_token]')?.value
                }
            }).then(response => {
                // 서버 응답 후 페이지 리디렉션
                if (response.redirected) {
                    window.location.href = response.url;
                }
            }).catch(error => {
                console.error('Form submission error:', error);
                alert('업로드 중 오류가 발생했습니다.');
            });
        });
    }

    updateFileText(); // 초기 로드 시 텍스트 설정
});