// models/User.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
    googleId: {
        type: String,
        sparse: true,
        unique: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        index: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    avatar: {
        type: String,
        default: null
    },
    password: {
        type: String,
        minlength: 6
    },
    role: {
        type: String,
        enum: ['user', 'admin', 'moderator'],
        default: 'user',
        index: true
    },
    permissions: [{
        type: String,
        enum: ['read', 'write', 'delete', 'admin']
    }],
    isActive: {
        type: Boolean,
        default: true,
        index: true
    },
    lastLogin: {
        type: Date
    },
    createdAt: {
        type: Date,
        default: Date.now,
        index: true
    },
    updatedAt: {
        type: Date,
        default: Date.now
    },
    hasCompletedOnboarding: {
        type: Boolean,
        default: false,
        index: true
    }
});

userSchema.index({ email: 1, isActive: 1 });
userSchema.index({ role: 1, isActive: 1 });

// Hash password before saving
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    if (!this.password) return next();

    try {
        const salt = await bcrypt.genSalt(12);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

userSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
    if (!this.password) return false;
    try {
        return await bcrypt.compare(candidatePassword, this.password);
    } catch (error) {
        console.error('Password comparison error:', error);
        return false;
    }
};

userSchema.methods.hasPermission = function(permission) {
    if (this.role === 'admin' || this.permissions.includes('admin')) {
        return true;
    }
    return this.permissions.includes(permission);
};

userSchema.methods.hasRole = function(role) {
    return this.role === role;
};

// Get user public profile (without sensitive data)
userSchema.methods.getPublicProfile = function() {
    return {
        id: this._id,
        email: this.email,
        name: this.name,
        avatar: this.avatar,
        role: this.role,
        permissions: this.permissions,
        // --- [QUAN TRỌNG] TRẢ VỀ TRƯỜNG NÀY CHO FRONTEND ---
        hasCompletedOnboarding: this.hasCompletedOnboarding,
        // --------------------------------------------------
        isActive: this.isActive,
        lastLogin: this.lastLogin,
        createdAt: this.createdAt
    };
};

userSchema.statics.findActive = function() {
    return this.find({ isActive: true });
};

userSchema.statics.findByRole = function(role) {
    return this.find({ role, isActive: true });
};

export default mongoose.model('User', userSchema);