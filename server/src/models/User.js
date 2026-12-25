import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Введите имя'],
      trim: true,
      minlength: [2, 'Имя должно содержать минимум 2 символа'],
      maxlength: [50, 'Имя слишком длинное — максимум 50 символов'],
    },
    email: {
      type: String,
      required: [true, 'Введите email'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [EMAIL_PATTERN, 'Проверьте формат email, например name@example.com'],
    },
    // select: false — хеш пароля не попадёт в обычные запросы и в JSON.
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
  },
  { timestamps: true },
);

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(String(candidate), this.passwordHash);
};

export const User = mongoose.model('User', userSchema);
