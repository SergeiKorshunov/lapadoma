import mongoose from 'mongoose';
import { CITIES, SEXES, SPECIES } from '../config/constants.js';

/** Ссылка на фото: пусто, локальная иллюстрация /images/... или http(s)-URL. */
function isValidImageSource(value) {
  if (!value) return true;
  if (value.startsWith('/images/')) return !/\s/.test(value);
  return /^https?:\/\/[^\s]+$/i.test(value);
}

const animalSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Введите кличку'],
      trim: true,
      minlength: [2, 'Кличка должна содержать минимум 2 символа'],
      maxlength: [40, 'Слишком длинная кличка — максимум 40 символов'],
    },
    species: {
      type: String,
      required: [true, 'Выберите вид питомца'],
      enum: { values: SPECIES, message: 'Вид питомца должен быть cat или dog' },
    },
    breed: {
      type: String,
      required: [true, 'Укажите породу или «Метис»'],
      trim: true,
      maxlength: [60, 'Слишком длинное название породы'],
    },
    sex: {
      type: String,
      required: [true, 'Выберите пол питомца'],
      enum: { values: SEXES, message: 'Пол должен быть male или female' },
    },
    ageMonths: {
      type: Number,
      required: [true, 'Укажите возраст'],
      min: [1, 'Возраст — целое число месяцев от 1 до 360'],
      max: [360, 'Возраст — целое число месяцев от 1 до 360'],
      validate: {
        validator: Number.isInteger,
        message: 'Возраст — целое число месяцев от 1 до 360',
      },
    },
    city: {
      type: String,
      required: [true, 'Выберите город'],
      enum: { values: CITIES, message: 'Выберите город из списка' },
    },
    image: {
      type: String,
      default: '',
      trim: true,
      validate: {
        validator: isValidImageSource,
        message: 'Укажите ссылку вида https://... или оставьте поле пустым',
      },
    },
    description: {
      type: String,
      required: [true, 'Расскажите о питомце'],
      trim: true,
      minlength: [20, 'Слишком короткое описание — расскажите хотя бы о характере (от 20 символов)'],
      maxlength: [2000, 'Описание слишком длинное — до 2000 символов'],
    },
    traits: {
      type: [{ type: String, trim: true }],
      default: [],
      validate: {
        validator: (traits) => traits.length <= 8,
        message: 'Не более 8 черт характера',
      },
    },
    vaccinated: { type: Boolean, default: false },
    sterilized: { type: Boolean, default: false },
    curator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Curator',
      required: [true, 'Выберите куратора питомца'],
    },
    // null — животное приюта; ObjectId — животное, созданное пользователем.
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    // Сортировка: стартовые животные 0..20, новые получают отрицательный sortOrder.
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

animalSchema.index({ sortOrder: 1 });
animalSchema.index({ curator: 1 });

export const Animal = mongoose.model('Animal', animalSchema);
