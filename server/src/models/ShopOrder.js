import mongoose from 'mongoose';

/**
 * Позиция заказа. Название, цена и примечание сохраняются как снимок:
 * если товар потом изменится или исчезнет, история заказа останется понятной.
 */
const shopOrderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ShopProduct',
      required: true,
    },
    slug: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    kind: { type: String, required: true, trim: true },
    icon: { type: String, trim: true, default: 'PawPrint' },
    unit: { type: String, trim: true, default: '' },
    forWhom: { type: String, trim: true, default: '' },
    price: { type: Number, required: true, min: 1 },
    quantity: { type: Number, required: true, min: 1, max: 99 },
    lineTotal: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const shopOrderSchema = new mongoose.Schema(
  {
    // null — гостевой заказ; ObjectId — заказ оформлен после входа в аккаунт.
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    number: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    items: {
      type: [shopOrderItemSchema],
      required: true,
      validate: {
        validator: (items) => Array.isArray(items) && items.length > 0,
        message: 'В заказе должна быть хотя бы одна позиция',
      },
    },
    customer: {
      name: {
        type: String,
        required: [true, 'Укажите имя'],
        trim: true,
        minlength: [2, 'Имя должно содержать минимум 2 символа'],
        maxlength: [80, 'Имя слишком длинное'],
      },
      contact: {
        type: String,
        required: [true, 'Укажите телефон или email'],
        trim: true,
        minlength: [5, 'Укажите телефон или email для связи'],
        maxlength: [120, 'Контакт слишком длинный'],
      },
      comment: {
        type: String,
        trim: true,
        maxlength: [500, 'Комментарий слишком длинный'],
        default: '',
      },
    },
    total: {
      type: Number,
      required: true,
      min: 1,
    },
    payment: {
      method: {
        type: String,
        enum: ['card'],
        default: 'card',
      },
      // Пока проект учебный, оплата картой работает в демо-режиме.
      mode: {
        type: String,
        enum: ['demo', 'live'],
        default: 'demo',
      },
      status: {
        type: String,
        enum: ['paid', 'pending', 'failed'],
        default: 'paid',
      },
      // Храним только последние 4 цифры. Полный номер карты на сервер не попадает.
      last4: {
        type: String,
        trim: true,
        match: [/^\d{4}$/, 'Некорректные последние 4 цифры карты'],
      },
      reference: {
        type: String,
        trim: true,
        default: '',
      },
    },
  },
  { timestamps: true },
);

shopOrderSchema.index({ createdAt: -1 });
shopOrderSchema.index({ user: 1, createdAt: -1 });

export const ShopOrder = mongoose.model('ShopOrder', shopOrderSchema);
