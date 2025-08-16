// Entry Reservation System JavaScript

// DOM Elements
let reservationForm, statusForm, statusResults;

// API Base URL - nginx will proxy this to backend
const API_BASE_URL = '/api/reservations';

// Sample data for demonstration (fallback)
let reservations = [];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    initializeFormHandlers();
    setTimeout(observeElements, 100);
});

function initializeApp() {
    // Initialize DOM elements
    reservationForm = document.getElementById('reservationForm');
    statusForm = document.getElementById('statusForm');
    statusResults = document.getElementById('statusResults');
    
    // Set minimum date to today
    const dateInput = document.getElementById('date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today);
    }
    
    // Add event listeners
    if (reservationForm) {
        reservationForm.addEventListener('submit', handleReservationSubmit);
    }
    if (statusForm) {
        statusForm.addEventListener('submit', handleStatusSearch);
    }
    
    // Add smooth scrolling for navigation links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', handleNavClick);
    });
    
    // Add form validation
    addFormValidation();
    
    // Show main page by default
    showMainPage();
}

// Page Navigation Functions
function showMainPage() {
    hideAllPages();
    const mainPage = document.getElementById('mainPage');
    if (mainPage) {
        mainPage.classList.remove('page-hidden');
        mainPage.classList.add('page-visible');
    }
    updateActiveNav('home');
}

function showReservationPage() {
    hideAllPages();
    const reservationPage = document.getElementById('reservationPage');
    if (reservationPage) {
        reservationPage.classList.remove('page-hidden');
        reservationPage.classList.add('page-visible');
    }
    updateActiveNav('reservation');
    
    // Re-initialize form elements
    reservationForm = document.getElementById('reservationForm');
    if (reservationForm) {
        reservationForm.addEventListener('submit', handleReservationSubmit);
        
        // Set minimum date to today
        const dateInput = document.getElementById('date');
        if (dateInput) {
            const today = new Date().toISOString().split('T')[0];
            dateInput.setAttribute('min', today);
        }
        
        addFormValidation();
    }
}

function showStatusPage() {
    hideAllPages();
    const statusPage = document.getElementById('statusPage');
    if (statusPage) {
        statusPage.classList.remove('page-hidden');
        statusPage.classList.add('page-visible');
    }
    updateActiveNav('status');
    
    // Re-initialize form elements
    statusForm = document.getElementById('statusForm');
    statusResults = document.getElementById('statusResults');
    if (statusForm) {
        statusForm.addEventListener('submit', handleStatusSearch);
        addPhoneValidation('search-phone');
    }
}

function hideAllPages() {
    const pages = ['mainPage', 'reservationPage', 'statusPage', 'guidePage', 'idCardPage', 'parkingPage', 'shuttlePage', 'contactPage', 'faqPage', 'locationPage', 'emailPage'];
    pages.forEach(pageId => {
        const page = document.getElementById(pageId);
        if (page) {
            page.classList.add('page-hidden');
            page.classList.remove('page-visible');
        }
    });
}

function updateActiveNav(activeSection) {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    const activeLink = document.querySelector(`a[href="#${activeSection}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
}

async function handleReservationSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(reservationForm);
    const reservationData = Object.fromEntries(formData);
    
    // Validate form
    if (!validateReservationForm(reservationData)) {
        return;
    }
    
    // Add loading state
    const submitButton = reservationForm.querySelector('.submit-button');
    submitButton.classList.add('loading');
    submitButton.disabled = true;
    
    try {
        // Prepare data for API
        const apiData = {
            name: reservationData.name,
            phone: reservationData.phone,
            email: reservationData.email,
            company: reservationData.company || '',
            visitDate: reservationData.date,
            visitTime: reservationData.time,
            purpose: reservationData.purpose,
            visitors: parseInt(reservationData.visitors),
            notes: reservationData.notes || ''
        };
        
        const response = await fetch(API_BASE_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(apiData)
        });
        
        if (response.ok) {
            const result = await response.json();
            
            // Show success message
            showSuccessMessage('예약이 성공적으로 신청되었습니다.');
            
            // Reset form
            reservationForm.reset();
            
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            throw new Error('예약 신청 중 오류가 발생했습니다.');
        }
    } catch (error) {
        console.error('Error creating reservation:', error);
        showErrorMessage('예약 신청 중 오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
        // Remove loading state
        submitButton.classList.remove('loading');
        submitButton.disabled = false;
    }
}

async function handleStatusSearch(e) {
    e.preventDefault();
    
    const phone = document.getElementById('search-phone').value.trim();
    
    if (!phone) {
        showErrorMessage('연락처를 입력해주세요.');
        return;
    }
    
    // Add loading state
    const searchButton = statusForm.querySelector('.search-button');
    searchButton.classList.add('loading');
    searchButton.disabled = true;
    
    try {
        const response = await fetch(`${API_BASE_URL}/phone/${encodeURIComponent(phone)}`);
        
        if (response.ok) {
            const userReservations = await response.json();
            displayReservations(userReservations);
        } else {
            throw new Error('예약 조회 중 오류가 발생했습니다.');
        }
    } catch (error) {
        console.error('Error searching reservations:', error);
        showErrorMessage('예약 조회 중 오류가 발생했습니다. 다시 시도해주세요.');
        displayReservations([]);
    } finally {
        // Remove loading state
        searchButton.classList.remove('loading');
        searchButton.disabled = false;
    }
}

function displayReservations(reservations) {
    statusResults.innerHTML = '';
    
    if (reservations.length === 0) {
        statusResults.innerHTML = `
            <div class="no-results">
                <p>해당 연락처로 등록된 예약이 없습니다.</p>
            </div>
        `;
    } else {
        reservations.forEach(reservation => {
            const reservationElement = createReservationElement(reservation);
            statusResults.appendChild(reservationElement);
        });
    }
    
    statusResults.classList.add('show');
    statusResults.scrollIntoView({ behavior: 'smooth' });
}

function createReservationElement(reservation) {
    const div = document.createElement('div');
    div.className = 'reservation-item fade-in-up';
    
    const statusText = getStatusText(reservation.status);
    const statusClass = getStatusClass(reservation.status);
    
    div.innerHTML = `
        <h4>예약 번호: ${reservation.id}</h4>
        <p><strong>이름:</strong> ${reservation.name}</p>
        <p><strong>방문 날짜:</strong> ${reservation.visitDate}</p>
        <p><strong>방문 시간:</strong> ${reservation.visitTime}</p>
        <p><strong>방문 목적:</strong> ${reservation.purpose}</p>
        <p><strong>방문 인원:</strong> ${reservation.visitors}명</p>
        <p><strong>상태:</strong> <span class="status-badge ${statusClass}">${statusText}</span></p>
        ${reservation.notes ? `<p><strong>요청사항:</strong> ${reservation.notes}</p>` : ''}
    `;
    
    return div;
}

function getStatusText(status) {
    switch (status) {
        case 'PENDING': return '대기중';
        case 'CONFIRMED': return '승인됨';
        case 'CANCELLED': return '취소됨';
        case 'COMPLETED': return '완료됨';
        default: return '알 수 없음';
    }
}

function getStatusClass(status) {
    switch (status) {
        case 'PENDING': return 'status-pending';
        case 'CONFIRMED': return 'status-confirmed';
        case 'CANCELLED': return 'status-cancelled';
        case 'COMPLETED': return 'status-completed';
        default: return 'status-pending';
    }
}

function validateReservationForm(data) {
    const requiredFields = ['name', 'phone', 'email', 'date', 'time', 'purpose', 'visitors'];
    
    for (const field of requiredFields) {
        if (!data[field] || data[field].trim() === '') {
            showErrorMessage(`${getFieldLabel(field)}을(를) 입력해주세요.`);
            return false;
        }
    }
    
    // Validate phone number
    const phoneRegex = /^010-\d{4}-\d{4}$/;
    if (!phoneRegex.test(data.phone)) {
        showErrorMessage('올바른 연락처 형식을 입력해주세요. (예: 010-1234-5678)');
        return false;
    }
    
    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
        showErrorMessage('올바른 이메일 형식을 입력해주세요.');
        return false;
    }
    
    // Validate date (should be today or future)
    const selectedDate = new Date(data.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
        showErrorMessage('과거 날짜는 선택할 수 없습니다.');
        return false;
    }
    
    // Check privacy agreement
    if (!data.privacy) {
        showErrorMessage('개인정보 수집 및 이용에 동의해주세요.');
        return false;
    }
    
    return true;
}

function getFieldLabel(field) {
    const labels = {
        name: '이름',
        phone: '연락처',
        email: '이메일',
        date: '방문 날짜',
        time: '방문 시간',
        purpose: '방문 목적',
        visitors: '방문 인원'
    };
    return labels[field] || field;
}

function addFormValidation() {
    // Real-time phone number formatting for all phone inputs
    addPhoneValidation('phone');
    addPhoneValidation('search-phone');
    
    // Real-time email validation
    const emailInput = document.getElementById('email');
    if (emailInput) {
        emailInput.addEventListener('blur', function(e) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (e.target.value && !emailRegex.test(e.target.value)) {
                e.target.setCustomValidity('올바른 이메일 형식을 입력해주세요.');
            } else {
                e.target.setCustomValidity('');
            }
        });
    }
}

// Phone validation function for reuse
function addPhoneValidation(phoneInputId) {
    const phoneInput = document.getElementById(phoneInputId);
    if (phoneInput) {
        phoneInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            
            if (value.length >= 3) {
                value = value.substring(0, 3) + '-' + value.substring(3);
            }
            if (value.length >= 8) {
                value = value.substring(0, 8) + '-' + value.substring(8, 12);
            }
            
            e.target.value = value;
        });
    }
}

function handleNavClick(e) {
    e.preventDefault();
    
    const targetId = e.target.getAttribute('href').substring(1);
    
    // Handle page navigation
    switch(targetId) {
        case 'home':
            showMainPage();
            break;
        case 'reservation':
            showReservationPage();
            break;
        case 'status':
            showStatusPage();
            break;
        case 'guide':
            // For guide section, you might want to show it in a modal or as a separate page
            showGuideSection();
            break;
        default:
            const targetElement = document.getElementById(targetId);
            if (targetElement) {
                const headerHeight = document.querySelector('.header').offsetHeight;
                const targetPosition = targetElement.offsetTop - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
            break;
    }
}

// Page navigation functions for all pages
function showGuidePage() {
    hideAllPages();
    const guidePage = document.getElementById('guidePage');
    if (guidePage) {
        guidePage.classList.remove('page-hidden');
        guidePage.classList.add('page-visible');
    }
}

function showIdCardPage() {
    hideAllPages();
    const idCardPage = document.getElementById('idCardPage');
    if (idCardPage) {
        idCardPage.classList.remove('page-hidden');
        idCardPage.classList.add('page-visible');
    }
}

function showParkingPage() {
    hideAllPages();
    const parkingPage = document.getElementById('parkingPage');
    if (parkingPage) {
        parkingPage.classList.remove('page-hidden');
        parkingPage.classList.add('page-visible');
    }
}

function showShuttlePage() {
    hideAllPages();
    const shuttlePage = document.getElementById('shuttlePage');
    if (shuttlePage) {
        shuttlePage.classList.remove('page-hidden');
        shuttlePage.classList.add('page-visible');
    }
}

function showContactPage() {
    hideAllPages();
    const contactPage = document.getElementById('contactPage');
    if (contactPage) {
        contactPage.classList.remove('page-hidden');
        contactPage.classList.add('page-visible');
    }
}

function showFaqPage() {
    hideAllPages();
    const faqPage = document.getElementById('faqPage');
    if (faqPage) {
        faqPage.classList.remove('page-hidden');
        faqPage.classList.add('page-visible');
    }
    initializeFaq();
}

function showLocationPage() {
    hideAllPages();
    const locationPage = document.getElementById('locationPage');
    if (locationPage) {
        locationPage.classList.remove('page-hidden');
        locationPage.classList.add('page-visible');
    }
}

function showEmailPage() {
    hideAllPages();
    const emailPage = document.getElementById('emailPage');
    if (emailPage) {
        emailPage.classList.remove('page-hidden');
        emailPage.classList.add('page-visible');
    }
}

function showGuideSection() {
    showGuidePage();
}

function scrollToReservation() {
    showReservationPage();
}

function showSuccessMessage(message) {
    showNotification(message, 'success');
}

function showErrorMessage(message) {
    showNotification(message, 'error');
}

function showNotification(message, type) {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-message">${message}</span>
            <button class="notification-close">&times;</button>
        </div>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#28a745' : '#dc3545'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 16px rgba(0,0,0,0.2);
        z-index: 10000;
        animation: slideInRight 0.3s ease-out;
        max-width: 400px;
    `;
    
    // Add close functionality
    const closeButton = notification.querySelector('.notification-close');
    closeButton.addEventListener('click', () => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    });
    
    // Add to DOM
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

// Add notification animations to CSS
const notificationStyles = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
    }
    
    .notification-close {
        background: none;
        border: none;
        color: white;
        font-size: 1.5rem;
        cursor: pointer;
        padding: 0;
        line-height: 1;
    }
    
    .notification-close:hover {
        opacity: 0.8;
    }
`;

// Add notification styles to head
const styleSheet = document.createElement('style');
styleSheet.textContent = notificationStyles;
document.head.appendChild(styleSheet);

// Add fade-in animation for elements when they come into view
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('fade-in-up');
        }
    });
}, observerOptions);

// Observe elements for animation
function observeElements() {
    const elementsToObserve = document.querySelectorAll('.guide-card, .reservation-form-container, .status-form-container, .service-card, .bottom-nav-item');
    elementsToObserve.forEach(element => {
        observer.observe(element);
    });
}

// FAQ functionality
function initializeFaq() {
    const faqItems = document.querySelectorAll('.faq-question');
    faqItems.forEach(item => {
        item.addEventListener('click', function() {
            const faqItem = this.parentElement;
            const faqAnswer = faqItem.querySelector('.faq-answer');
            const isActive = this.classList.contains('active');
            
            // Close all other FAQ items
            document.querySelectorAll('.faq-question').forEach(q => {
                q.classList.remove('active');
                q.parentElement.querySelector('.faq-answer').classList.remove('active');
            });
            
            // Toggle current item
            if (!isActive) {
                this.classList.add('active');
                faqAnswer.classList.add('active');
            }
        });
    });
}

// Form handling for all new pages
function handleIdCardForm(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData);
    
    showSuccessMessage('출입증 신청이 완료되었습니다.');
    event.target.reset();
}

function handleParkingForm(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData);
    
    showSuccessMessage('주차신청이 완료되었습니다.');
    event.target.reset();
}

function handleContactForm(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData);
    
    showSuccessMessage('문의사항이 접수되었습니다.');
    event.target.reset();
}

// Initialize form event listeners
function initializeFormHandlers() {
    // ID Card form
    const idCardForm = document.getElementById('idCardForm');
    if (idCardForm) {
        idCardForm.addEventListener('submit', handleIdCardForm);
        addPhoneValidation('idPhone');
    }
    
    // Parking form
    const parkingForm = document.getElementById('parkingForm');
    if (parkingForm) {
        parkingForm.addEventListener('submit', handleParkingForm);
        addPhoneValidation('parkingPhone');
    }
    
    // Contact form
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactForm);
        addPhoneValidation('contactPhone');
    }
}

// Global functions accessible from HTML onclick events
window.showMainPage = showMainPage;
window.showReservationPage = showReservationPage;
window.showStatusPage = showStatusPage;
window.showGuidePage = showGuidePage;
window.showIdCardPage = showIdCardPage;
window.showParkingPage = showParkingPage;
window.showShuttlePage = showShuttlePage;
window.showContactPage = showContactPage;
window.showFaqPage = showFaqPage;
window.showLocationPage = showLocationPage;
window.showEmailPage = showEmailPage;
window.scrollToReservation = scrollToReservation;