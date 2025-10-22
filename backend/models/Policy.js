import mongoose from "mongoose";

const policySchema = new mongoose.Schema({
    customerName: {
        type: String,
        required: [true, 'Customer name is required'],
        trim: true,
        minlength: [2, 'Name must be at least 2 characters long']
    },
    product: {
        type: String,
        required: [true, 'Product is required'],
        trim: true
    },
    premium: {
        type: String,
        required: [true, 'Premium amount is required'],
        trim: true
    },
    policyNumber: {
        type: String,
        required: [true, 'Policy number is required'],
        unique: true,
        trim: true,
        index: true,
        validate: {
            validator: function(value) {
                // Allow alphanumeric characters, hyphens, and spaces (will be cleaned)
                return /^[A-Z0-9\s-]+$/i.test(value) && value.length >= 3;
            },
            message: 'Policy number must contain only letters, numbers, spaces, and hyphens, and be at least 3 characters long'
        }
    }
}, {
    timestamps: true,
    versionKey: false
});

// Add indexes for frequently queried fields
policySchema.index({ customerName: 1 });
policySchema.index({ createdAt: -1 });

// Add method to format policy data
policySchema.methods.toJSON = function() {
    const policy = this.toObject();
    delete policy.__v;
    return policy;
};

// Pre-save middleware to clean policy number
policySchema.pre('save', function(next) {
    if (this.policyNumber) {
        // Clean the policy number: remove spaces, replace with hyphens, remove invalid characters
        this.policyNumber = this.policyNumber.trim().replace(/\s+/g, '-').replace(/[^A-Z0-9-]/gi, '');
    }
    next();
});

export default mongoose.model("Policy", policySchema);