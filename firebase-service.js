// Firebase Service Layer - Database Operations
// This file provides a clean API for all database operations

class FirebaseService {
    constructor() {
        this.db = window.firebaseDb;
        this.auth = window.firebaseAuth;
        this.realtimeDb = window.firebaseRealtimeDb;
        
        // Collections
        this.usersCollection = 'users';
        this.appointmentsCollection = 'appointments';
        this.medicalRecordsCollection = 'medical_records';
        this.paymentsCollection = 'payments';
        this.chatMessagesCollection = 'chat_messages';
    }

    // ==================== AUTHENTICATION ====================

    // Sign up new user
    async signUp(email, password, userData) {
        try {
            const userCredential = await this.auth.createUserWithEmailAndPassword(email, password);
            const user = userCredential.user;

            // Store additional user data in Firestore
            await this.db.collection(this.usersCollection).doc(user.uid).set({
                uid: user.uid,
                email: email,
                username: userData.username,
                phone: userData.phone || '',
                createdAt: new Date().toISOString(),
                lastLogin: null,
                profileComplete: false
            });

            return { success: true, user: user, uid: user.uid };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Sign in existing user
    async signIn(email, password) {
        try {
            const userCredential = await this.auth.signInWithEmailAndPassword(email, password);
            const user = userCredential.user;

            // Update last login
            await this.db.collection(this.usersCollection).doc(user.uid).update({
                lastLogin: new Date().toISOString()
            });

            // Get user data
            const userDoc = await this.db.collection(this.usersCollection).doc(user.uid).get();
            const userData = userDoc.data();

            return { success: true, user: user, userData: userData };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Sign out
    async signOut() {
        try {
            await this.auth.signOut();
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Get current user
    getCurrentUser() {
        return this.auth.currentUser;
    }

    // Auth state observer
    onAuthStateChanged(callback) {
        this.auth.onAuthStateChanged(callback);
    }

    // Reset password
    async resetPassword(email) {
        try {
            await this.auth.sendPasswordResetEmail(email);
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // ==================== USERS ====================

    // Get user by ID
    async getUser(userId) {
        try {
            const doc = await this.db.collection(this.usersCollection).doc(userId).get();
            if (doc.exists) {
                return { success: true, data: doc.data() };
            }
            return { success: false, error: 'User not found' };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Update user profile
    async updateUserProfile(userId, userData) {
        try {
            await this.db.collection(this.usersCollection).doc(userId).update({
                ...userData,
                profileComplete: true
            });
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // ==================== APPOINTMENTS ====================

    // Create appointment
    async createAppointment(appointmentData) {
        try {
            const docRef = await this.db.collection(this.appointmentsCollection).add({
                ...appointmentData,
                status: 'confirmed',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            });
            return { success: true, id: docRef.id };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Get appointments for a user
    async getUserAppointments(userId) {
        try {
            const snapshot = await this.db.collection(this.appointmentsCollection)
                .where('patientId', '==', userId)
                .orderBy('createdAt', 'desc')
                .get();
            
            const appointments = [];
            snapshot.forEach(doc => {
                appointments.push({ id: doc.id, ...doc.data() });
            });
            
            return { success: true, data: appointments };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Update appointment status
    async updateAppointmentStatus(appointmentId, status) {
        try {
            await this.db.collection(this.appointmentsCollection).doc(appointmentId).update({
                status: status,
                updatedAt: new Date().toISOString()
            });
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Cancel appointment
    async cancelAppointment(appointmentId) {
        return this.updateAppointmentStatus(appointmentId, 'cancelled');
    }

    // ==================== MEDICAL RECORDS ====================

    // Save medical record/analysis
    async saveMedicalRecord(recordData) {
        try {
            const docRef = await this.db.collection(this.medicalRecordsCollection).add({
                ...recordData,
                createdAt: new Date().toISOString()
            });
            return { success: true, id: docRef.id };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Get user's medical records
    async getUserMedicalRecords(userId) {
        try {
            const snapshot = await this.db.collection(this.medicalRecordsCollection)
                .where('patientId', '==', userId)
                .orderBy('createdAt', 'desc')
                .get();
            
            const records = [];
            snapshot.forEach(doc => {
                records.push({ id: doc.id, ...doc.data() });
            });
            
            return { success: true, data: records };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // ==================== PAYMENTS ====================

    // Record payment
    async recordPayment(paymentData) {
        try {
            const docRef = await this.db.collection(this.paymentsCollection).add({
                ...paymentData,
                status: 'completed',
                createdAt: new Date().toISOString()
            });
            return { success: true, id: docRef.id };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Get user's payments
    async getUserPayments(userId) {
        try {
            const snapshot = await this.db.collection(this.paymentsCollection)
                .where('patientId', '==', userId)
                .orderBy('createdAt', 'desc')
                .get();
            
            const payments = [];
            snapshot.forEach(doc => {
                payments.push({ id: doc.id, ...doc.data() });
            });
            
            return { success: true, data: payments };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // ==================== REALTIME LISTENERS ====================

    // Listen to appointment changes in real-time
    onAppointmentsChange(userId, callback) {
        return this.db.collection(this.appointmentsCollection)
            .where('patientId', '==', userId)
            .onSnapshot(snapshot => {
                const appointments = [];
                snapshot.forEach(doc => {
                    appointments.push({ id: doc.id, ...doc.data() });
                });
                callback(appointments);
            });
    }

    // ==================== DATA MIGRATION ====================

    // Migrate data from localStorage to Firebase
    async migrateFromLocalStorage(userId) {
        try {
            // Migrate appointments
            const localAppointments = JSON.parse(localStorage.getItem('appointments') || '[]');
            for (const appointment of localAppointments) {
                if (appointment.patientId === userId) {
                    await this.createAppointment(appointment);
                }
            }

            // Clear localStorage after successful migration
            localStorage.removeItem('appointments');
            
            return { success: true, message: 'Data migrated successfully' };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // ==================== UTILITY METHODS ====================

    // Check if Firebase is initialized
    isInitialized() {
        return this.db !== undefined && this.auth !== undefined;
    }

    // Get Firebase URL
    getDatabaseUrl() {
        return firebase.database().ref().toString();
    }
}

// Initialize and export the service
const firebaseService = new FirebaseService();
window.firebaseService = firebaseService;

console.log('Firebase Service initialized!');