// AURA Beauty Studio - Cloud Database Sync Engine (Firebase Firestore & Offline Fallback)

// ====================================================
// 1. FIREBASE CONFIGURATION
// ====================================================
// TO GO LIVE: Paste your Google Firebase Web App configuration object below:
const firebaseConfig = {
    apiKey: "AIzaSyBU4qSvnYJuTVe9CuFUcx10TjqdNXGAf70",
    authDomain: "saloondemo-889a8.firebaseapp.com",
    projectId: "saloondemo-889a8",
    storageBucket: "saloondemo-889a8.firebasestorage.app",
    messagingSenderId: "473363316601",
    appId: "1:473363316601:web:828a00cb930777d9e439a8",
    measurementId: "G-KHTY3RNCQ3"
};

// ====================================================
// 2. DATABASE ROUTER STATE & HELPER LAYER
// ====================================================
const AuraDB = {
    isFirebaseReady: false,
    useFirebase: false,
    firestore: null,
    listeners: [],

    // Initialize database
    init(callback) {
        // Check if Firebase projectId is configured
        if (firebaseConfig.projectId && firebaseConfig.projectId.trim() !== "") {
            this.useFirebase = true;
            this.loadFirebaseSDKs(() => {
                try {
                    // Initialize Firebase App
                    const app = firebase.initializeApp(firebaseConfig);
                    // Initialize Firestore
                    this.firestore = firebase.firestore(app);
                    this.isFirebaseReady = true;
                    console.log("AuraDB: Firebase Firestore connected successfully.");
                    if (callback) callback(true);
                } catch (error) {
                    console.error("AuraDB: Firebase initialization failed. Falling back to offline simulator.", error);
                    this.useFirebase = false;
                    this.setupLocalFallback();
                    if (callback) callback(false);
                }
            });
        } else {
            console.log("AuraDB: No Firebase Project ID found. Running in Offline Simulator mode.");
            this.useFirebase = false;
            this.setupLocalFallback();
            if (callback) callback(false);
        }
    },

    // Dynamically inject Firebase script tags (Compat SDKs)
    loadFirebaseSDKs(onLoadCallback) {
        const sdkURL = "https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js";
        const firestoreURL = "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore-compat.js";

        // Injects App SDK
        const scriptApp = document.createElement("script");
        scriptApp.src = sdkURL;
        scriptApp.onload = () => {
            // Injects Firestore SDK
            const scriptFS = document.createElement("script");
            scriptFS.src = firestoreURL;
            scriptFS.onload = onLoadCallback;
            document.head.appendChild(scriptFS);
        };
        document.head.appendChild(scriptApp);
    },

    // Setup Offline LocalStorage Sync (shares data across open tabs/pages in real-time)
    setupLocalFallback() {
        window.addEventListener('storage', (e) => {
            if (e.key === 'aura_bookings') {
                this.triggerListeners();
            }
        });
    },

    // Register listener for real-time data changes
    subscribe(callback) {
        this.listeners.push(callback);
        
        if (this.useFirebase) {
            const isAdmin = window.location.pathname.includes('admin.html');
            
            if (isAdmin) {
                // Admin has permission to list the entire collection
                const unsubscribe = this.firestore.collection("bookings")
                    .orderBy("created", "desc")
                    .onSnapshot((snapshot) => {
                        const bookings = [];
                        snapshot.forEach((doc) => {
                            bookings.push({ id: doc.id, ...doc.data() });
                        });
                        callback(bookings);
                    }, (error) => {
                        console.error("AuraDB: Firestore snapshot stream error. Retrying locally...", error);
                        callback(this.getLocalBookings());
                    });
                return unsubscribe;
            } else {
                // Regular customer only reads their specific booked IDs
                const myIds = JSON.parse(localStorage.getItem('aura_my_booking_ids')) || [];
                if (myIds.length === 0) {
                    callback([]);
                    return () => {};
                }
                
                const unsubscribes = [];
                const currentBookings = {};
                
                myIds.forEach((id) => {
                    const unsub = this.firestore.collection("bookings").doc(id)
                        .onSnapshot((doc) => {
                            if (doc.exists) {
                                currentBookings[id] = { id: doc.id, ...doc.data() };
                            } else {
                                delete currentBookings[id];
                            }
                            // Trigger callback with sorted list
                            const list = Object.values(currentBookings).sort((a, b) => b.created - a.created);
                            callback(list);
                        }, (error) => {
                            console.error("AuraDB: Error reading booking document", error);
                        });
                    unsubscribes.push(unsub);
                });
                
                return () => {
                    unsubscribes.forEach(unsub => unsub());
                };
            }
        } else {
            // Local fallback trigger
            callback(this.getLocalBookings());
            return () => {
                this.listeners = this.listeners.filter(l => l !== callback);
            };
        }
    },

    triggerListeners() {
        const bookings = this.getLocalBookings();
        this.listeners.forEach(callback => callback(bookings));
    },

    getLocalBookings() {
        return JSON.parse(localStorage.getItem('aura_bookings')) || [];
    },

    saveLocalBookings(bookings) {
        localStorage.setItem('aura_bookings', JSON.stringify(bookings));
        this.triggerListeners();
    },

    // ====================================================
    // 3. DATABASE OPERATIONS (CRUD)
    // ====================================================

    // Save a booking
    saveBooking(booking, callback) {
        booking.status = booking.status || "Pending";
        
        if (this.useFirebase && this.isFirebaseReady) {
            // Save to Firestore
            this.firestore.collection("bookings").doc(booking.id).set(booking)
                .then(() => {
                    if (callback) callback(true, booking);
                })
                .catch((error) => {
                    console.error("AuraDB: Firestore save failed. Saving locally.", error);
                    this.saveBookingLocally(booking);
                    if (callback) callback(true, booking);
                });
        } else {
            this.saveBookingLocally(booking);
            if (callback) callback(true, booking);
        }
    },

    saveBookingLocally(booking) {
        const bookings = this.getLocalBookings();
        bookings.push(booking);
        this.saveLocalBookings(bookings);
    },

    // Update status
    updateBookingStatus(bookingId, newStatus, callback) {
        if (this.useFirebase && this.isFirebaseReady) {
            this.firestore.collection("bookings").doc(bookingId).update({ status: newStatus })
                .then(() => {
                    if (callback) callback(true);
                })
                .catch((error) => {
                    console.error("AuraDB: Firestore update failed. Updating locally.", error);
                    this.updateBookingStatusLocally(bookingId, newStatus);
                    if (callback) callback(true);
                });
        } else {
            this.updateBookingStatusLocally(bookingId, newStatus);
            if (callback) callback(true);
        }
    },

    updateBookingStatusLocally(bookingId, newStatus) {
        let bookings = this.getLocalBookings();
        bookings = bookings.map(b => {
            if (b.id === bookingId) {
                b.status = newStatus;
            }
            return b;
        });
        this.saveLocalBookings(bookings);
    },

    // Delete booking
    deleteBooking(bookingId, callback) {
        if (this.useFirebase && this.isFirebaseReady) {
            this.firestore.collection("bookings").doc(bookingId).delete()
                .then(() => {
                    if (callback) callback(true);
                })
                .catch((error) => {
                    console.error("AuraDB: Firestore delete failed. Deleting locally.", error);
                    this.deleteBookingLocally(bookingId);
                    if (callback) callback(true);
                });
        } else {
            this.deleteBookingLocally(bookingId);
            if (callback) callback(true);
        }
    },

    deleteBookingLocally(bookingId) {
        let bookings = this.getLocalBookings();
        bookings = bookings.filter(b => b.id !== bookingId);
        this.saveLocalBookings(bookings);
    }
};

// Bind to window to allow global script references
window.AuraDB = AuraDB;
