// AURA Beauty Studio - Administrative Dashboard Control Logic

let allBookingsList = [];
let activeStatusFilter = 'all';

// Initialize Admin Portal
document.addEventListener('DOMContentLoaded', () => {
    // 1. Session Gate Authentication Check
    checkAdminSession();

    // 2. Setup Filter Button Click Handlers
    setupStatusFilters();
});

// Gate check
function checkAdminSession() {
    const isLogged = sessionStorage.getItem('aura_admin_logged');
    if (isLogged === 'true') {
        unlockDashboard();
    } else {
        lockDashboard();
    }
}

// Lock dashboard display gate
function lockDashboard() {
    document.getElementById('login-gate').style.display = 'flex';
    document.getElementById('dashboard-shell').style.display = 'none';
}

// Unlock dashboard display shell
function unlockDashboard() {
    document.getElementById('login-gate').style.display = 'none';
    document.getElementById('dashboard-shell').style.display = 'block';

    // Initialize Database Subscriptions
    initializeDatabase();
}

// Authenticate passcode input
async function handleAdminLogin(event) {
    event.preventDefault();
    const passcode = document.getElementById('passcode-input').value.trim();
    const errorEl = document.getElementById('login-error-msg');

    // SHA-256 Hash of "aura123"
    const targetHash = "5f253db1700aa24fc601450fe55edae679facaab0ae5a544868c5b2acfcaefae";

    try {
        // Hash the entered passcode
        const msgBuffer = new TextEncoder().encode(passcode);
        const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const enteredHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

        if (enteredHash === targetHash) {
            sessionStorage.setItem('aura_admin_logged', 'true');
            errorEl.style.display = 'none';
            document.getElementById('passcode-input').value = '';
            unlockDashboard();
        } else {
            errorEl.style.display = 'block';
        }
    } catch (e) {
        console.error("Hashing failed, falling back to plaintext check", e);
        // Fallback in case of legacy browser environment
        if (passcode === 'aura123') {
            sessionStorage.setItem('aura_admin_logged', 'true');
            errorEl.style.display = 'none';
            document.getElementById('passcode-input').value = '';
            unlockDashboard();
        } else {
            errorEl.style.display = 'block';
        }
    }
}

// Terminate Session
function handleAdminLogout() {
    sessionStorage.removeItem('aura_admin_logged');
    lockDashboard();
}

// Initialize Database connection and subscribe to changes
function initializeDatabase() {
    window.AuraDB.init(() => {
        // Subscribe to real-time sync stream
        window.AuraDB.subscribe((bookings) => {
            allBookingsList = bookings;
            // Update UI widgets
            updateAnalyticsDashboard();
            filterBookingsTable();
        });
    });
}

// Update statistics panels
function updateAnalyticsDashboard() {
    const totalBookingsEl = document.getElementById('stat-total-bookings');
    const totalRevenueEl = document.getElementById('stat-total-revenue');
    const completedBookingsEl = document.getElementById('stat-completed-bookings');
    const avgTicketEl = document.getElementById('stat-avg-ticket');

    if (!totalBookingsEl) return;

    // Filter out Cancelled bookings for revenue metrics
    const nonCancelled = allBookingsList.filter(b => b.status !== 'Cancelled');
    const completed = allBookingsList.filter(b => b.status === 'Completed');

    // Calculations
    const totalCount = allBookingsList.length;
    const completedCount = completed.length;
    const totalRevenue = nonCancelled.reduce((sum, b) => sum + b.price, 0);
    const averageTicket = nonCancelled.length > 0 ? (totalRevenue / nonCancelled.length) : 0;

    // Populate DOM
    totalBookingsEl.textContent = totalCount;
    totalRevenueEl.textContent = `₹${totalRevenue.toLocaleString('en-IN')}`;
    completedBookingsEl.textContent = completedCount;
    avgTicketEl.textContent = `₹${Math.round(averageTicket).toLocaleString('en-IN')}`;
}

// Set click events on status tabs
function setupStatusFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeStatusFilter = btn.getAttribute('data-filter-status');
            filterBookingsTable();
        });
    });
}

// Main table renderer filtering dataset
function filterBookingsTable() {
    const tbody = document.getElementById('admin-bookings-tbody');
    if (!tbody) return;

    const searchQuery = document.getElementById('admin-search-input').value.toLowerCase().trim();
    const stylistFilter = document.getElementById('filter-stylist-select').value;

    // Filter logic
    let filtered = [...allBookingsList];

    // A. Filter by status tabs
    if (activeStatusFilter !== 'all') {
        filtered = filtered.filter(b => b.status === activeStatusFilter);
    }

    // B. Filter by stylist select dropdown
    if (stylistFilter !== 'all') {
        filtered = filtered.filter(b => b.stylist.name === stylistFilter);
    }

    // C. Search input match
    if (searchQuery !== '') {
        filtered = filtered.filter(b => {
            const clientMatch = b.client.name.toLowerCase().includes(searchQuery) || 
                                b.client.email.toLowerCase().includes(searchQuery) ||
                                b.client.phone.includes(searchQuery);
            const idMatch = b.id.toLowerCase().includes(searchQuery);
            const stylistNameMatch = b.stylist.name.toLowerCase().includes(searchQuery);
            return clientMatch || idMatch || stylistNameMatch;
        });
    }

    // Sort: Newest created first (or closest appointment date)
    // We sort by creation date descending to keep track of new submissions easily
    filtered.sort((a, b) => new Date(b.created) - new Date(a.created));

    // Render logic
    if (filtered.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" class="table-empty-state">
                    <i class="fa-regular fa-folder-open"></i>
                    <p>No bookings found matching filters.</p>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = filtered.map(booking => {
        const formattedDate = new Date(booking.date).toLocaleDateString('en-US', {
            weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
        });
        const serviceNames = booking.services.map(s => s.name).join(', ');
        
        let statusBadgeClass = 'badge-pending';
        if (booking.status === 'Confirmed') statusBadgeClass = 'badge-confirmed';
        else if (booking.status === 'Completed') statusBadgeClass = 'badge-completed';
        else if (booking.status === 'Cancelled') statusBadgeClass = 'badge-cancelled';

        return `
            <tr>
                <td style="font-weight: 700; color: var(--color-accent);">${booking.id}</td>
                <td>
                    <strong>${formattedDate}</strong><br>
                    <span style="font-size: 0.75rem; color: var(--color-text-secondary);"><i class="fa-regular fa-clock"></i> ${booking.time}</span>
                </td>
                <td>
                    <div class="client-info-block">
                        <span class="client-name">${escapeHTML(booking.client.name)}</span>
                        <span class="client-meta"><i class="fa-regular fa-envelope"></i> ${escapeHTML(booking.client.email)}</span>
                        <span class="client-meta"><i class="fa-solid fa-phone"></i> ${escapeHTML(booking.client.phone)}</span>
                        ${booking.client.notes ? `<span class="client-meta" style="font-style: italic; color:var(--color-accent);"><i class="fa-regular fa-comment"></i> ${escapeHTML(booking.client.notes)}</span>` : ''}
                    </div>
                </td>
                <td style="font-weight: 500;">${booking.stylist.name}</td>
                <td>
                    <div class="treatments-tags" title="${serviceNames}">
                        ${serviceNames}
                    </div>
                </td>
                <td style="color: var(--color-text-secondary);">${booking.duration}m</td>
                <td style="font-weight: 700;">₹${booking.price.toLocaleString('en-IN')}</td>
                <td>
                    <span class="badge ${statusBadgeClass}">${booking.status}</span>
                </td>
                <td style="text-align: right;">
                    <div class="action-cell">
                        <select class="status-select" onchange="updateBookingStatus('${booking.id}', this.value)">
                            <option value="Pending" ${booking.status === 'Pending' ? 'selected' : ''}>Pending</option>
                            <option value="Confirmed" ${booking.status === 'Confirmed' ? 'selected' : ''}>Confirmed</option>
                            <option value="Completed" ${booking.status === 'Completed' ? 'selected' : ''}>Completed</option>
                            <option value="Cancelled" ${booking.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                        </select>
                        <button class="btn-delete" onclick="deleteBookingRecord('${booking.id}')" title="Delete Booking Permanently">
                            <i class="fa-regular fa-trash-can"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// Action Changers
function updateBookingStatus(bookingId, newStatus) {
    window.AuraDB.updateBookingStatus(bookingId, newStatus, (success) => {
        if (success) {
            showToastNotification("Booking status updated to " + newStatus);
        }
    });
}

function deleteBookingRecord(bookingId) {
    if (confirm("Are you sure you want to permanently delete this booking record? This cannot be undone.")) {
        window.AuraDB.deleteBooking(bookingId, (success) => {
            if (success) {
                showToastNotification("Booking record deleted successfully.");
            }
        });
    }
}

// Success Toast Display
function showToastNotification(message) {
    const toast = document.getElementById('toast-notification');
    const msgSpan = document.getElementById('toast-message');
    if (!toast || !msgSpan) return;

    msgSpan.textContent = message;
    toast.classList.add('active');

    setTimeout(() => {
        toast.classList.remove('active');
    }, 3000);
}

// HTML Sanitize / Escape utility to prevent XSS (Script Injection)
function escapeHTML(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
