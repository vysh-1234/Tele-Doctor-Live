const mongoose = require('mongoose');

const MedicalRecordSchema = new mongoose.Schema({
    patient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    patientName: {
        type: String,
        required: true
    },
    reportType: {
        type: String,
        enum: [
            'blood-test',
            'urine-test',
            'x-ray',
            'ecg',
            'mri',
            'ct-scan',
            'ultrasound',
            'other'
        ],
        required: true
    },
    symptoms: {
        type: String,
        default: ''
    },
    medicalHistory: {
        type: String,
        default: ''
    },
    labResults: {
        type: String,
        default: ''
    },
    analysis: {
        summary: {
            type: String,
            required: true
        },
        concerns: {
            type: String,
            required: true
        },
        recommendations: {
            type: String,
            required: true
        },
        nextSteps: {
            type: String,
            required: true
        }
    },
    fileUrl: {
        type: String,
        default: ''
    },
    fileName: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
});

// Index for efficient queries
MedicalRecordSchema.index({ patient: 1, createdAt: -1 });
MedicalRecordSchema.index({ reportType: 1 });

module.exports = mongoose.model('MedicalRecord', MedicalRecordSchema);