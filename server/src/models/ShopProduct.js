import mongoose from 'mongoose';

/** Категории помощи. Значения совпадают с фильтрами на странице «Помогите нам». */
export const SHOP_CATEGORIES = ['food', 'foster', 'health', 'care', 'donation'];

/** Тип позиции: обычный товар, услуга или пожертвование. */
export const SHOP_KINDS = ['product', 'service', 'donation'];

const shopProductSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: [true, 'Укажите slug товара'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Укажите название товара'],
      trim: true,
      minlength: [3, 'Название должно содержать минимум 3 символа'],
      maxlength: [120, 'Слишком длинное название — максимум 120 символов'],
    },
    category: {
      type: String,
      required: [true, 'Выберите категорию'],
      enum: { values: SHOP_CATEGORIES, message: 'Неизвестная категория товара' },
    },
    kind: {
      type: String,
      enum: { values: SHOP_KINDS, message: 'Неизвестный тип позиции' },
      default: 'product',
    },
    icon: {
      type: String,
      trim: true,
      default: 'PawPrint',
    },
    unit: {
      type: String,
      required: [true, 'Укажите единицу товара'],
      trim: true,
      maxlength: [40, 'Слишком длинная единица товара'],
      default: '1 штука',
    },
    // Примечание «для кого»: например, «Для кошки», «Для суки», «Один питомец».
    forWhom: {
      type: String,
      trim: true,
      maxlength: [80, 'Слишком длинное примечание'],
      default: '',
    },
    description: {
      type: String,
      required: [true, 'Добавьте описание товара'],
      trim: true,
      minlength: [10, 'Описание должно содержать минимум 10 символов'],
      maxlength: [600, 'Описание слишком длинное — до 600 символов'],
    },
    price: {
      type: Number,
      required: [true, 'Укажите цену'],
      min: [1, 'Цена должна быть больше нуля'],
      max: [500000, 'Слишком большая цена'],
      validate: {
        validator: Number.isInteger,
        message: 'Цена должна быть целым числом рублей',
      },
    },
    order: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

shopProductSchema.index({ order: 1 });
shopProductSchema.index({ category: 1, order: 1 });

export const ShopProduct = mongoose.model('ShopProduct', shopProductSchema);
