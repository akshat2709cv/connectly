const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: 80
    },
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      lowercase: true,
      minlength: 3,
      maxlength: 30,
      match: [/^[a-z0-9_]+$/, 'Username can contain lowercase letters, numbers, and underscores only']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6
    },
    profileImage: {
      type: String,
      default: '/images/default-avatar.svg'
    },
    coverImage: {
      type: String,
      default: '/images/default-cover.svg'
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 160,
      default: ''
    },
    location: {
      type: String,
      trim: true,
      maxlength: 80,
      default: ''
    },
    website: {
      type: String,
      trim: true,
      maxlength: 120,
      default: ''
    },
    followers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    following: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ]
  },
  { timestamps: true }
);

userSchema.index({ fullName: 'text', username: 'text' });

module.exports = mongoose.model('User', userSchema);
