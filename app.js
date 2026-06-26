// AURA Beauty Studio - Dynamic Logic and Appointment Booking Wizard

// ----------------------------------------------------
// 1. DATABASE STRUCTURES (Services, Stylists, Testimonials)
// ----------------------------------------------------

const servicesData = [
    { id: 'h1', category: 'hair', name: 'Signature Haircut & Blow Dry', price: 1800, duration: 60, desc: 'Personalized haircut, washing with premium shampoo, relaxing head massage and custom style finish.' },
    { id: 'h2', category: 'hair', name: 'Balayage & Glow Treatment', price: 5000, duration: 150, desc: 'Hand-painted dimensional highlights paired with a deep conditioning gloss seal.' },
    { id: 'h3', category: 'hair', name: 'Keratin Smoothing Therapy', price: 6000, duration: 120, desc: 'Revitalizing keratin infusion designed to eliminate frizz and add intense shine.' },
    { id: 'h4', category: 'hair', name: 'Volumizing Blowout Ritual', price: 1200, duration: 45, desc: 'Professional wash, scalp activation, and signature bouncy blowout finish.' },
    
    { id: 'n1', category: 'nails', name: 'AURA Custom Gel Manicure', price: 1500, duration: 45, desc: 'Nail shaping, cuticle detailing, hand massage, and long-lasting gel coating.' },
    { id: 'n2', category: 'nails', name: 'Luxury Pedicure Spa Ritual', price: 2200, duration: 60, desc: 'Warm salt soak, organic sugar scrub exfoliation, massage, and hot stone finish.' },
    { id: 'n3', category: 'nails', name: 'Artist Accent Nail Design', price: 800, duration: 30, desc: 'Custom hand-painted nail accents or minimalist abstract line artwork.' },
    { id: 'n4', category: 'nails', name: 'Nourishing Paraffin Pack', price: 900, duration: 25, desc: 'Deeply moisturizing hot wax bath for dry, tired hands and cuticles.' },
    
    { id: 'f1', category: 'face', name: 'Cellular Hydration Infusion', price: 2800, duration: 60, desc: 'Intense hyaluronic misting, enzyme exfoliation, and cooling moisture mask.' },
    { id: 'f2', category: 'face', name: 'Gold Collagen Firming Facial', price: 4000, duration: 75, desc: 'Firming collagen peptide massage followed by a premium sheet mask application.' },
    { id: 'f3', category: 'face', name: 'Purifying Herbal Detox', price: 2400, duration: 50, desc: 'Warm botanical steam, gentle extractions, and calming clay healing wrap.' },
    
    { id: 'b1', category: 'body', name: 'Signature Aromatherapy Massage', price: 3200, duration: 60, desc: 'Gentle Swedish massage combined with organic lavender and eucalyptus oils.' },
    { id: 'b2', category: 'body', name: 'Deep Tissue Muscle Relief', price: 3800, duration: 75, desc: 'Targeted slow strokes and deep pressure to release chronic muscle tensions.' },
    { id: 'b3', category: 'body', name: 'Volcanic Hot Stone Ritual', price: 4200, duration: 90, desc: 'Warm basalt stones placed along energy paths to deliver profound muscle melt.' }
];

const staffData = [
    { id: 's0', name: 'Any Artist', role: 'Matches with first available expert', image: 'assets/images/stylist_1.png', rating: 5.0 },
    { id: 's1', name: 'Elena Rostova', role: 'Master Hair Stylist', image: 'assets/images/stylist_1.png', rating: 4.9 },
    { id: 's2', name: 'Kristina Vane', role: 'Nail Art Specialist', image: 'assets/images/stylist_1.png', rating: 4.8 },
    { id: 's3', name: 'Maria Larsson', role: 'Certified Skin Therapist', image: 'assets/images/stylist_1.png', rating: 5.0 }
];

const testimonialsData = [
    { text: "AURA is a dream. The aesthetic is so calming, and the hot stone ritual melted all my stress. Truly premium service.", author: "Sophia Bennett", service: "Volcanic Hot Stone Ritual" },
    { text: "Elena is a magician! She knew exactly what balayage tone would look natural. I have never loved my hair more.", author: "Olivia Martinez", service: "Balayage & Glow" },
    { text: "The custom gel manicure was spotless, and the hand massage was so relaxing. Excellent hygiene standards.", author: "Isabella V.", service: "AURA Gel Manicure" },
    { text: "My skin felt completely renewed after the collagen facial. Highly professional staff and comfortable treatment rooms.", author: "Emma Watson", service: "Gold Collagen Facial" }
];

// ----------------------------------------------------
// 2. STATE VARIABLE MANAGERS
// ----------------------------------------------------

let bookingState = {
    currentStep: 1,
    selectedServices: [],
    selectedStylist: staffData[0], // Default: Any Artist
    selectedDate: null,
    selectedTime: null,
    clientInfo: { name: '', phone: '', email: '', notes: '' }
};

let currentCalendarMonth = new Date();
let testimonialIndex = 0;

// ----------------------------------------------------
// 3. INITIALIZATION & LAYOUT RENDERING
// ----------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {
    // A. Render Main Service Catalog
    renderCatalogList('hair', 'hair-services-list');
    renderCatalogList('nails', 'nails-services-list');
    renderCatalogList('face', 'face-services-list');
    renderCatalogList('body', 'body-services-list');

    // B. Render Home Stylist Cards
    renderStylistsGrid();

    // C. Render Testimonials Carousel
    renderTestimonials();

    // D. Initialize Wizard Options
    renderWizardServices();
    renderWizardStaff();

    // E. Setup Sticky Header
    window.addEventListener('scroll', handleHeaderScroll);

    // F. Setup Service Tabs filter
    setupServiceTabs();

    // G. Setup Testimonial Carousel Click Hooks
    document.getElementById('prev-testimonial').addEventListener('click', prevTestimonial);
    document.getElementById('next-testimonial').addEventListener('click', nextTestimonial);

    // H. Setup Hamburger Menu Toggle
    const hamburger = document.getElementById('hamburger-menu');
    const navMenu = document.getElementById('nav-menu');
    hamburger.addEventListener('click', () => {
        navMenu.classList.toggle('mobile-active');
        hamburger.classList.toggle('active');
    });

    // I. Setup Wizard Buttons Navigation
    document.getElementById('btn-wizard-next').addEventListener('click', advanceWizardStep);
    document.getElementById('btn-wizard-prev').addEventListener('click', retreatWizardStep);

    // J. Setup Calendar Nav Button hooks
    document.getElementById('prev-month').addEventListener('click', () => adjustCalendarMonth(-1));
    document.getElementById('next-month').addEventListener('click', () => adjustCalendarMonth(1));

    // K. Initialize cloud database subscription
    initializeDatabaseSync();

    // Smooth navigation drawer backdrop closing
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('mobile-active');
            hamburger.classList.remove('active');
        });
    });
});

// Render Main Service Lists
function renderCatalogList(category, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const filtered = servicesData.filter(s => s.category === category);
    container.innerHTML = filtered.map(service => `
        <div class="service-item" id="item-${service.id}">
            <div class="service-title-price">
                <h4 class="service-name">${service.name}</h4>
                <span class="service-price">₹${service.price}</span>
            </div>
            <div class="service-meta-desc">
                <p class="service-desc">${service.desc}</p>
                <div class="service-duration">
                    <i class="fa-regular fa-clock"></i> ${service.duration}m
                </div>
                <button class="service-book-btn" onclick="toggleServiceSelection('${service.id}')" data-id="${service.id}">
                    Add
                </button>
            </div>
        </div>
    `).join('');
}

// Render Stylists Grid
function renderStylistsGrid() {
    const grid = document.getElementById('team-grid-container');
    if (!grid) return;

    // Filter out "Any Artist" for the home showcase
    const actualStaff = staffData.filter(s => s.id !== 's0');
    grid.innerHTML = actualStaff.map(staff => `
        <div class="team-card">
            <div class="team-img-wrapper">
                <img src="${staff.image}" alt="${staff.name}">
            </div>
            <div class="team-info">
                <span class="team-role">${staff.role}</span>
                <h3 class="team-name">${staff.name}</h3>
                <div class="team-socials">
                    <a href="#" aria-label="${staff.name} Instagram"><i class="fa-brands fa-instagram"></i></a>
                    <a href="#" aria-label="${staff.name} Pinterest"><i class="fa-brands fa-pinterest-p"></i></a>
                </div>
            </div>
        </div>
    `).join('');
}

// Service Catalog category tabs handler
function setupServiceTabs() {
    const tabs = document.querySelectorAll('.tab-btn');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const cat = tab.getAttribute('data-category');
            document.querySelectorAll('.services-category-block').forEach(block => {
                block.classList.remove('active');
            });
            const activeBlock = document.getElementById(`cat-${cat}`);
            if (activeBlock) activeBlock.classList.add('active');
        });
    });
}

// Header scrolled styling
function handleHeaderScroll() {
    const header = document.getElementById('header');
    if (window.scrollY > 40) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
}

// ----------------------------------------------------
// 4. TESTIMONIAL CAROUSEL SLIDER
// ----------------------------------------------------

function renderTestimonials() {
    const track = document.getElementById('testimonial-track-container');
    const dotsContainer = document.getElementById('carousel-dots-container');
    if (!track || !dotsContainer) return;

    track.innerHTML = testimonialsData.map((t, idx) => `
        <div class="testimonial-slide ${idx === 0 ? 'active' : ''}" data-index="${idx}">
            <i class="fa-solid fa-quote-left quote-icon"></i>
            <p class="testimonial-text">"${t.text}"</p>
            <h4 class="testimonial-author">${t.author}</h4>
            <span class="testimonial-service">${t.service}</span>
        </div>
    `).join('');

    dotsContainer.innerHTML = testimonialsData.map((_, idx) => `
        <span class="dot ${idx === 0 ? 'active' : ''}" onclick="goToTestimonial(${idx})"></span>
    `).join('');
}

function updateTestimonialSlider() {
    const slides = document.querySelectorAll('.testimonial-slide');
    const dots = document.querySelectorAll('.dot');
    
    slides.forEach((slide, idx) => {
        if (idx === testimonialIndex) {
            slide.classList.add('active');
        } else {
            slide.classList.remove('active');
        }
    });

    dots.forEach((dot, idx) => {
        if (idx === testimonialIndex) {
            dot.classList.add('active');
        } else {
            dot.classList.remove('active');
        }
    });
}

function nextTestimonial() {
    testimonialIndex = (testimonialIndex + 1) % testimonialsData.length;
    updateTestimonialSlider();
}

function prevTestimonial() {
    testimonialIndex = (testimonialIndex - 1 + testimonialsData.length) % testimonialsData.length;
    updateTestimonialSlider();
}

function goToTestimonial(idx) {
    testimonialIndex = idx;
    updateTestimonialSlider();
}

// ----------------------------------------------------
// 5. APPOINTMENT BOOKING WIZARD CONTROL LOGIC
// ----------------------------------------------------

function openBookingModal() {
    document.getElementById('booking-modal').classList.add('active');
    document.body.style.overflow = 'hidden'; // Lock background scrolling
    updateWizardUI();
}

function closeBookingModal() {
    document.getElementById('booking-modal').classList.remove('active');
    document.body.style.overflow = 'auto'; // Unlock background scrolling
}

// Render dynamic services in step 1 of wizard
function renderWizardServices() {
    const list = document.getElementById('wizard-services-list');
    if (!list) return;

    list.innerHTML = servicesData.map(service => `
        <div class="service-select-card" id="select-card-${service.id}" onclick="toggleServiceSelection('${service.id}')">
            <div class="service-select-info">
                <span class="service-select-name">${service.name}</span>
                <div class="service-select-meta">
                    <span>₹${service.price}</span>
                    <span><i class="fa-regular fa-clock"></i> ${service.duration} min</span>
                </div>
            </div>
            <div class="service-select-checkbox">
                <i class="fa-solid fa-check"></i>
            </div>
        </div>
    `).join('');
}

// Render staff in step 2 of wizard
function renderWizardStaff() {
    const grid = document.getElementById('wizard-staff-list');
    if (!grid) return;

    grid.innerHTML = staffData.map(staff => `
        <div class="staff-select-card ${bookingState.selectedStylist.id === staff.id ? 'selected' : ''}" id="staff-card-${staff.id}" onclick="selectStylist('${staff.id}')">
            <div class="staff-select-avatar">
                <img src="${staff.image}" alt="${staff.name}">
            </div>
            <div class="staff-select-info">
                <span class="staff-select-name">${staff.name}</span>
                <span class="staff-select-role">${staff.role}</span>
            </div>
        </div>
    `).join('');
}

// Toggle selection of services (can be called from main page or modal)
function toggleServiceSelection(serviceId) {
    const service = servicesData.find(s => s.id === serviceId);
    if (!service) return;

    const index = bookingState.selectedServices.findIndex(s => s.id === serviceId);
    
    if (index > -1) {
        // Remove service
        bookingState.selectedServices.splice(index, 1);
    } else {
        // Add service
        bookingState.selectedServices.push(service);
    }

    // Synchronize catalog list add button text & style
    syncCatalogAddButtons();

    // Synchronize wizard list visual state
    const selectCard = document.getElementById(`select-card-${serviceId}`);
    if (selectCard) {
        if (bookingState.selectedServices.some(s => s.id === serviceId)) {
            selectCard.classList.add('selected');
        } else {
            selectCard.classList.remove('selected');
        }
    }

    // Refresh Sidebar Summary calculations
    updateSidebarSummary();
}

function syncCatalogAddButtons() {
    servicesData.forEach(service => {
        const btn = document.querySelector(`.service-book-btn[data-id="${service.id}"]`);
        if (!btn) return;

        const isSelected = bookingState.selectedServices.some(s => s.id === service.id);
        if (isSelected) {
            btn.textContent = 'Selected';
            btn.classList.add('selected');
        } else {
            btn.textContent = 'Add';
            btn.classList.remove('selected');
        }
    });
}

function selectStylist(staffId) {
    const staff = staffData.find(s => s.id === staffId);
    if (!staff) return;

    bookingState.selectedStylist = staff;

    // Reset visual cards state
    document.querySelectorAll('.staff-select-card').forEach(card => {
        card.classList.remove('selected');
    });

    const activeCard = document.getElementById(`staff-card-${staffId}`);
    if (activeCard) activeCard.classList.add('selected');

    updateSidebarSummary();
}

// Calculates and updates the floating summary panel
function updateSidebarSummary() {
    const servicesList = document.getElementById('summary-selected-services');
    const totalDurationEl = document.getElementById('summary-total-duration');
    const totalPriceEl = document.getElementById('summary-total-price');
    const footerBlock = document.getElementById('summary-footer-block');
    const stylistBlock = document.getElementById('summary-stylist-block');
    const datetimeBlock = document.getElementById('summary-datetime-block');

    if (bookingState.selectedServices.length === 0) {
        servicesList.innerHTML = `<p class="summary-empty">No treatments selected yet</p>`;
        footerBlock.style.display = 'none';
        stylistBlock.style.display = 'none';
        datetimeBlock.style.display = 'none';
        return;
    }

    // Render list
    servicesList.innerHTML = bookingState.selectedServices.map(service => `
        <div class="summary-service-row">
            <span>${service.name}</span>
            <div style="display: flex; gap: 8px; align-items: center;">
                <span>₹${service.price}</span>
                <span class="summary-remove-service" onclick="toggleServiceSelection('${service.id}')"><i class="fa-solid fa-xmark"></i></span>
            </div>
        </div>
    `).join('');

    // Sum Totals
    const totalDuration = bookingState.selectedServices.reduce((sum, s) => sum + s.duration, 0);
    const totalPrice = bookingState.selectedServices.reduce((sum, s) => sum + s.price, 0);

    totalDurationEl.textContent = `${totalDuration} min`;
    totalPriceEl.textContent = `₹${totalPrice.toLocaleString('en-IN')}`;
    footerBlock.style.display = 'block';

    // Show selected stylist
    stylistBlock.style.display = 'block';
    document.getElementById('summary-selected-stylist').textContent = bookingState.selectedStylist.name;

    // Show date / time if selected
    if (bookingState.selectedDate && bookingState.selectedTime) {
        datetimeBlock.style.display = 'block';
        const formattedDate = new Date(bookingState.selectedDate).toLocaleDateString('en-US', {
            weekday: 'short', month: 'short', day: 'numeric'
        });
        document.getElementById('summary-selected-datetime').textContent = `${formattedDate} @ ${bookingState.selectedTime}`;
    } else {
        datetimeBlock.style.display = 'none';
    }
}

// ----------------------------------------------------
// 6. CALENDAR GENERATOR & TIME SLOTS WIDGET
// ----------------------------------------------------

function adjustCalendarMonth(direction) {
    currentCalendarMonth.setMonth(currentCalendarMonth.getMonth() + direction);
    renderCalendar();
}

function renderCalendar() {
    const monthEl = document.getElementById('calendar-current-month');
    const daysGrid = document.getElementById('calendar-days-grid');
    if (!monthEl || !daysGrid) return;

    const year = currentCalendarMonth.getFullYear();
    const month = currentCalendarMonth.getMonth();

    monthEl.textContent = currentCalendarMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    // Days grid setup
    daysGrid.innerHTML = '';

    // Weekdays titles
    const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
    weekdays.forEach(day => {
        const el = document.createElement('span');
        el.className = 'calendar-weekday';
        el.textContent = day;
        daysGrid.appendChild(el);
    });

    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Padding empty cells
    for (let i = 0; i < firstDayIndex; i++) {
        const emptyCell = document.createElement('span');
        daysGrid.appendChild(emptyCell);
    }

    // Days listing
    for (let day = 1; day <= totalDays; day++) {
        const dayButton = document.createElement('button');
        dayButton.className = 'calendar-day';
        dayButton.textContent = day;

        const cellDate = new Date(year, month, day);
        const dateString = cellDate.toISOString().split('T')[0];

        // Disable past days
        if (cellDate < today) {
            dayButton.classList.add('disabled');
        } else {
            dayButton.addEventListener('click', () => selectBookingDate(dateString));
        }

        // Active highlighted selection
        if (bookingState.selectedDate === dateString) {
            dayButton.classList.add('active');
        }

        daysGrid.appendChild(dayButton);
    }
}

function selectBookingDate(dateString) {
    bookingState.selectedDate = dateString;
    bookingState.selectedTime = null; // Reset time when date changes

    // Re-render Calendar to show active day
    renderCalendar();

    // Generate Mock Time Slots
    renderTimeSlots();
    updateSidebarSummary();
}

function renderTimeSlots() {
    const container = document.getElementById('time-slots-grid-container');
    if (!container) return;

    if (!bookingState.selectedDate) {
        container.innerHTML = `<p class="summary-empty" style="grid-column: span 2;">Please select a date first</p>`;
        return;
    }

    // Available slots 9:00 AM - 6:00 PM
    const slots = [
        "09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", 
        "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM", 
        "05:00 PM", "06:00 PM"
    ];

    // Seeded random factor based on date and stylist ID to mock random availability
    const seed = bookingState.selectedDate.split('-')[2] + (bookingState.selectedStylist.id.charCodeAt(1) || 1);
    
    container.innerHTML = slots.map((slot, index) => {
        // Make 2 slots booked/unavailable at random based on seed
        const isBooked = (parseInt(seed) * (index + 3)) % 5 === 0; 
        const isActive = bookingState.selectedTime === slot;

        return `
            <button class="time-slot ${isBooked ? 'disabled' : ''} ${isActive ? 'active' : ''}" 
                    ${isBooked ? 'disabled' : ''} 
                    onclick="selectTimeSlot('${slot}')">
                ${slot}
            </button>
        `;
    }).join('');
}

function selectTimeSlot(slot) {
    bookingState.selectedTime = slot;
    
    // Highlight slot
    document.querySelectorAll('.time-slot').forEach(el => {
        el.classList.remove('active');
        if (el.textContent.trim() === slot) el.classList.add('active');
    });

    updateSidebarSummary();
}

// ----------------------------------------------------
// 7. WIZARD STEP NAVIGATION & FORM VALIDATION
// ----------------------------------------------------

function advanceWizardStep() {
    if (validateCurrentStep()) {
        if (bookingState.currentStep < 4) {
            bookingState.currentStep++;
            updateWizardUI();
        } else if (bookingState.currentStep === 4) {
            // Process finalize booking
            processBookingSubmit();
        }
    }
}

function retreatWizardStep() {
    if (bookingState.currentStep > 1) {
        bookingState.currentStep--;
        updateWizardUI();
    }
}

function validateCurrentStep() {
    if (bookingState.currentStep === 1) {
        if (bookingState.selectedServices.length === 0) {
            alert("Please select at least one treatment before continuing.");
            return false;
        }
    } else if (bookingState.currentStep === 2) {
        if (!bookingState.selectedStylist) {
            alert("Please select a stylist.");
            return false;
        }
    } else if (bookingState.currentStep === 3) {
        if (!bookingState.selectedDate || !bookingState.selectedTime) {
            alert("Please select an available date and pick a time slot.");
            return false;
        }
    } else if (bookingState.currentStep === 4) {
        const name = document.getElementById('client-name').value.trim();
        const phone = document.getElementById('client-phone').value.trim();
        const email = document.getElementById('client-email').value.trim();
        const notes = document.getElementById('client-notes').value.trim();

        if (!name || !phone || !email) {
            alert("Please fill in all required contact details (*).");
            return false;
        }

        // Email regex verification
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            alert("Please input a valid email address.");
            return false;
        }

        bookingState.clientInfo = { name, phone, email, notes };
    }
    return true;
}

function updateWizardUI() {
    // A. Toggle panels visibility
    document.querySelectorAll('.step-panel').forEach((panel, idx) => {
        if (idx === (bookingState.currentStep - 1)) {
            panel.classList.add('active');
        } else {
            panel.classList.remove('active');
        }
    });

    // B. Manage wizard steps circles indicators
    const stepElements = document.querySelectorAll('.wizard-step');
    stepElements.forEach(stepEl => {
        const stepNum = parseInt(stepEl.getAttribute('data-step'));
        stepEl.classList.remove('active', 'completed');
        
        if (stepNum === bookingState.currentStep) {
            stepEl.classList.add('active');
        } else if (stepNum < bookingState.currentStep) {
            stepEl.classList.add('completed');
        }
    });

    // C. Adjust the connector line progress
    const progressEl = document.getElementById('step-progress-bar');
    if (progressEl) {
        const percentage = ((bookingState.currentStep - 1) / 3) * 100;
        progressEl.style.width = `${percentage}%`;
    }

    // D. Control wizard footer navigation buttons
    const prevBtn = document.getElementById('btn-wizard-prev');
    const nextBtn = document.getElementById('btn-wizard-next');
    const footer = document.getElementById('wizard-navigation-footer');

    if (bookingState.currentStep === 5) {
        // Success step has no wizard controls
        footer.style.display = 'none';
    } else {
        footer.style.display = 'flex';
        prevBtn.style.display = bookingState.currentStep === 1 ? 'none' : 'block';
        nextBtn.textContent = bookingState.currentStep === 4 ? 'Confirm Booking' : 'Continue';
    }

    // E. Initialize sub-widgets if entering step 3
    if (bookingState.currentStep === 3) {
        renderCalendar();
        renderTimeSlots();
    }
}

// ----------------------------------------------------
// 8. BOOKING PROCESS, LOCALSTORAGE & CONFIRMATION
// ----------------------------------------------------

function processBookingSubmit() {
    const nextBtn = document.getElementById('btn-wizard-next');
    if (nextBtn) {
        nextBtn.disabled = true;
        nextBtn.textContent = "Processing...";
    }

    // Generate Booking reference ID
    const refId = 'AURA-' + Math.floor(100000 + Math.random() * 900000);
    const totalDuration = bookingState.selectedServices.reduce((sum, s) => sum + s.duration, 0);
    const totalPrice = bookingState.selectedServices.reduce((sum, s) => sum + s.price, 0);

    const bookingObject = {
        id: refId,
        services: bookingState.selectedServices,
        stylist: bookingState.selectedStylist,
        date: bookingState.selectedDate,
        time: bookingState.selectedTime,
        duration: totalDuration,
        price: totalPrice,
        client: bookingState.clientInfo,
        status: "Pending",
        created: new Date().toISOString()
    };

    // Save to Database Service
    window.AuraDB.saveBooking(bookingObject, (success) => {
        if (success) {
            // Save booking ID to local list for secure querying
            const myIds = JSON.parse(localStorage.getItem('aura_my_booking_ids')) || [];
            if (!myIds.includes(bookingObject.id)) {
                myIds.push(bookingObject.id);
                localStorage.setItem('aura_my_booking_ids', JSON.stringify(myIds));
            }

            // Render Success Receipt layout
            renderReceipt(bookingObject);

            // Show toast message
            showToastNotification("Booking Saved Successfully!");

            // Reset submit button state
            if (nextBtn) {
                nextBtn.disabled = false;
                nextBtn.textContent = "Confirm Booking";
            }

            // Set wizard current step to success (step 5)
            bookingState.currentStep = 5;
            updateWizardUI();

            // Clear state data (keep stylist default)
            bookingState.selectedServices = [];
            bookingState.selectedDate = null;
            bookingState.selectedTime = null;
            bookingState.clientInfo = { name: '', phone: '', email: '', notes: '' };

            // Clear form inputs
            document.getElementById('booking-details-form').reset();

            // Reset homepage services list selection indicators
            syncCatalogAddButtons();
            updateSidebarSummary();
        } else {
            alert("There was an issue saving your booking. Please try again.");
        }
    });
}

function renderReceipt(booking) {
    const card = document.getElementById('booking-receipt-card');
    if (!card) return;

    const formattedDate = new Date(booking.date).toLocaleDateString('en-US', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });

    card.innerHTML = `
        <div class="receipt-header">
            <span class="receipt-label">Booking Invitation</span>
            <span class="receipt-id">${booking.id}</span>
        </div>
        <div class="receipt-row">
            <span class="receipt-label">Stylist:</span>
            <span class="receipt-value">${booking.stylist.name}</span>
        </div>
        <div class="receipt-row">
            <span class="receipt-label">Date:</span>
            <span class="receipt-value">${formattedDate}</span>
        </div>
        <div class="receipt-row">
            <span class="receipt-label">Time Slot:</span>
            <span class="receipt-value">${booking.time}</span>
        </div>
        <div class="receipt-row">
            <span class="receipt-label">Client Name:</span>
            <span class="receipt-value">${booking.client.name}</span>
        </div>
        <div class="receipt-services-list">
            ${booking.services.map(s => `
                <div class="receipt-service-item">
                    <span>${s.name}</span>
                    <span>₹${s.price.toLocaleString('en-IN')}</span>
                </div>
            `).join('')}
        </div>
        <div class="receipt-total">
            <span>Total Price:</span>
            <span>₹${booking.price.toLocaleString('en-IN')}</span>
        </div>
    `;
}

// ----------------------------------------------------
// 9. CLIENT BOOKINGS MANAGEMENT PANEL (DRAWER)
// ----------------------------------------------------

function openBookingsDrawer() {
    document.getElementById('bookings-drawer').classList.add('active');
    document.getElementById('drawer-overlay').classList.add('active');
    renderBookingsDrawer();
}

function closeBookingsDrawer() {
    document.getElementById('bookings-drawer').classList.remove('active');
    document.getElementById('drawer-overlay').classList.remove('active');
}

function renderBookingsDrawer(bookingsList) {
    const container = document.getElementById('drawer-bookings-container');
    if (!container) return;

    const bookings = bookingsList || window.AuraDB.getLocalBookings();

    if (bookings.length === 0) {
        container.innerHTML = `
            <div class="drawer-empty-state">
                <i class="fa-regular fa-folder-open"></i>
                <p>You have no scheduled appointments yet.</p>
                <button class="btn btn-primary" onclick="closeBookingsDrawer(); openBookingModal();" style="margin-top: 16px;">Book Now</button>
            </div>
        `;
        return;
    }

    container.innerHTML = bookings.map(booking => {
        const formattedDate = new Date(booking.date).toLocaleDateString('en-US', {
            weekday: 'short', month: 'short', day: 'numeric'
        });
        const serviceNames = booking.services.map(s => s.name).join(', ');
        const status = booking.status || 'Pending';

        return `
            <div class="user-booking-card">
                <div class="user-booking-card-header">
                    <span class="user-booking-id">${booking.id}</span>
                    <span class="user-booking-status status-${status.toLowerCase()}">${status}</span>
                </div>
                <div class="user-booking-info-row">
                    <i class="fa-regular fa-calendar"></i>
                    <span>${formattedDate} @ ${booking.time}</span>
                </div>
                <div class="user-booking-info-row">
                    <i class="fa-regular fa-user"></i>
                    <span>Stylist: ${booking.stylist.name}</span>
                </div>
                <div class="user-booking-services">
                    <strong>Treatments:</strong> ${serviceNames}
                </div>
                <div class="user-booking-info-row" style="justify-content: space-between;">
                    <span>Total Cost: <strong>₹${booking.price.toLocaleString('en-IN')}</strong></span>
                    <button class="user-booking-cancel-btn" onclick="cancelAppointment('${booking.id}')">
                        Cancel Appointment
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function cancelAppointment(bookingId) {
    if (confirm("Are you sure you want to cancel this booking?")) {
        window.AuraDB.deleteBooking(bookingId, (success) => {
            if (success) {
                // Clear from local list
                let myIds = JSON.parse(localStorage.getItem('aura_my_booking_ids')) || [];
                myIds = myIds.filter(id => id !== bookingId);
                localStorage.setItem('aura_my_booking_ids', JSON.stringify(myIds));

                showToastNotification("Booking Cancelled Successfully.");
            }
        });
    }
}

function updateSavedBookingsBadge(bookingsList) {
    const badge = document.getElementById('bookings-badge');
    if (!badge) return;

    const bookings = bookingsList || window.AuraDB.getLocalBookings();
    if (bookings.length > 0) {
        badge.textContent = bookings.length;
        badge.style.display = 'flex';
    } else {
        badge.style.display = 'none';
    }
}

// Database real-time sync subscription for customer client
function initializeDatabaseSync() {
    window.AuraDB.init(() => {
        // Subscribe to changes in real-time
        window.AuraDB.subscribe((bookings) => {
            updateSavedBookingsBadge(bookings);
            
            // Only update drawer if it's currently open
            const drawer = document.getElementById('bookings-drawer');
            if (drawer && drawer.classList.contains('active')) {
                renderBookingsDrawer(bookings);
            }
        });
    });
}

// ----------------------------------------------------
// 10. TOAST NOTIFICATION UTILITIES
// ----------------------------------------------------

function showToastNotification(message) {
    const toast = document.getElementById('toast-notification');
    const msgSpan = document.getElementById('toast-message');
    if (!toast || !msgSpan) return;

    msgSpan.textContent = message;
    toast.classList.add('active');

    setTimeout(() => {
        toast.classList.remove('active');
    }, 4000);
}
