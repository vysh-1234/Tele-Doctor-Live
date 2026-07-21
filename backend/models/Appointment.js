const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema({
    patient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    patientName: {
        type: String,
        required: true
    },
    patientEmail: {
        type: String,
        required: true
    },
    patientPhone: {
        type: String,
        required: true
    },
    patientAge: {
        type: Number,
        required: true,
        min: 1,
        max: 120
    },
    doctor: {
        id: {
            type: Number,
            required: true
        },
        name: {
            type: String,
            required: true
        },
        specialty: {
            type: String,
            required: true
        },
        experience: String,
        rating: String,
        fee: {
            type: Number,
            required: true
        },
        avatar: String
    },
    location: {
        id: {
            type: Number,
            required: true
        },
        name: {
            type: String,
            required: true
        },
        address: {
            type: String,
            required: true
        },
        distance: String
    },
    date: {
        type: String,
        required: true
    },
    time: {
        timeString: {
            type: String,
            required: true
        },
        hour: {
            type: Number,
            required: true
        },
        minute: {
            type: Number,
            required: true
        }
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'completed', 'cancelled', 'no-show'],
        default: 'confirmed'
    },
    notes: {
        type: String,
        default: ''
    },
    prescription: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
});

// Index for efficient queries
AppointmentSchema.index({ patient: 1, createdAt: -1 });
AppointmentSchema.index({ date: 1, time: 1 });
AppointmentSchema.index({ status: 1 });

// Static method to get appointments for a patient
AppointmentSchema.statics.findByPatient = function(patientId) {
    return this.find({ patient: patientId }).sort({ createdAt: -1 });
};

// Static method to get upcoming appointments
AppointmentSchema.statics.findUpcoming = function(patientId) {
    const today = new Date().toISOString().split('T')[0];
    return this.find({ 
        patient: patientId, 
        date: { $gte: today },
        status: { $in: ['confirmed', 'pending'] }
    }).sort({ date: 1, time: 1 });
};

module.exports = mongoose.model('Appointment', AppointmentSchema);