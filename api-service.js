// API Service - Backend Integration
// This file provides a clean API for all backend operations

class APIService {
    constructor() {
        // Backend API URL - change this to your deployed backend URL in production
        this.baseURL = 'http://localhost:5000/api';
        this.token = null;
        this.user = null;
        
        // Load token from localStorage if exists
        this.loadToken();
    }

    // ==================== AUTHENTICATION ====================

    // Set API base URL
    setBaseURL(url) {
        this.baseURL = url;
    }

    // Load token from storage
    loadToken() {
        const savedToken = localStorage.getItem('authToken');
        const savedUser = localStorage.getItem('currentUser');
        
        if (savedToken) {
            this.token = savedToken;
        }
        if (savedUser) {
            try {
                this.user = JSON.parse(savedUser);
            } catch (e) {
                console.error('Error parsing saved user:', e);
            }
        }
    }

    // Save token to storage
    saveToken(token, user) {
        this.token = token;
        this.user = user;
        localStorage.setItem('authToken', token);
        localStorage.setItem('currentUser', JSON.stringify(user));
    }

    // Clear token from storage
    clearToken() {
        this.token = null;
        this.user = null;
        localStorage.removeItem('authToken');
        localStorage.removeItem('currentUser');
    }

    // Get auth headers
    getAuthHeaders() {
        const headers = {
            'Content-Type': 'application/json'
        };
        
        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }
        
        return headers;
    }

    // Generic API call
    async apiCall(endpoint, method = 'GET', body = null) {
        const url = `${this.baseURL}${endpoint}`;
        const options = {
            method,
            headers: this.getAuthHeaders()
        };
        
        if (body && method !== 'GET') {
            options.body = JSON.stringify(body);
        }

        try {
            const response = await fetch(url, options);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'API call failed');
            }

            return data;
        } catch (error) {
            console.error(`API Error (${method} ${endpoint}):`, error.message);
            throw error;
        }
    }

    // ==================== AUTH ENDPOINTS ====================

    // Register new user
    async register(userData) {
        try {
            const response = await this.apiCall('/auth/register', 'POST', userData);
            
            if (response.success) {
                this.saveToken(response.token, response.user);
            }
            
            return response;
        } catch (error) {
            return {
                success: false,
                message: error.message,
                errors: error.errors
            };
        }
    }

    // Login user
    async login(email, password) {
        try {
            const response = await this.apiCall('/auth/login', 'POST', { email, password });
            
            if (response.success) {
                this.saveToken(response.token, response.user);
            }
            
            return response;
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    // Logout user
    async logout() {
        this.clearToken();
        return { success: true, message: 'Logged out successfully' };
    }

    // Get current user
    async getCurrentUser() {
        try {
            if (!this.token) {
                return { success: false, message: 'Not authenticated' };
            }
            
            const response = await this.apiCall('/auth/me', 'GET');
            return response;
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    // Update profile
    async updateProfile(userData) {
        try {
            const response = await this.apiCall('/auth/profile', 'PUT', userData);
            
            if (response.success && this.user) {
                // Update local user data
                this.user = { ...this.user, ...response.user };
                localStorage.setItem('currentUser', JSON.stringify(this.user));
            }
            
            return response;
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    // Check if user is authenticated
    isAuthenticated() {
        return !!this.token && !!this.user;
    }

    // Get current user data
    getUser() {
        return this.user;
    }

    // ==================== APPOINTMENT ENDPOINTS ====================

    // Create appointment
    async createAppointment(appointmentData) {
        try {
            const response = await this.apiCall('/appointments', 'POST', appointmentData);
            return response;
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    // Get user's appointments
async getAppointments() {
    try {
        const response = await this.apiCall('/appointments', 'GET');
        return response;
    } catch (error) {
        return {
            success: false,
            message: error.message
        };
    }
}

// Cancel appointment
async cancelAppointment(id) {
    try {
        const response = await this.apiCall(`/appointments/${id}`, 'DELETE');
        return response;
    } catch (error) {
        return {
            success: false,
            message: error.message
        };
    }
}
    // ==================== HEALTH CHECK ====================

    // Check API health
    async checkHealth() {
        try {
            const response = await this.apiCall('/health', 'GET');
            return response;
        } catch (error) {
            return {
                success: false,
                message: 'Backend server is not reachable'
            };
        }
    }

    // ==================== DATA MIGRATION ====================

    // Migrate data from localStorage to backend
    async migrateFromLocalStorage() {
        try {
            // Migrate appointments
            const localAppointments = JSON.parse(localStorage.getItem('appointments') || '[]');
            let migratedCount = 0;
            
            for (const appointment of localAppointments) {
                const result = await this.createAppointment(appointment);
                if (result.success) {
                    migratedCount++;
                }
            }
            
            // Clear localStorage after successful migration
            if (migratedCount > 0) {
                localStorage.removeItem('appointments');
            }
            
            return {
                success: true,
                message: `Migrated ${migratedCount} appointments to backend`,
                count: migratedCount
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }
}

// Initialize and export the service
const apiService = new APIService();
window.apiService = apiService;

console.log('API Service initialized!');
console.log('Backend URL:', apiService.baseURL);

