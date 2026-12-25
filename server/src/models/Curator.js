import mongoose from 'mongoose';

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

const curatorSchema = new mongoose.Schema(
  {
    // slug — публичный строковый id: marina, nadezhda, sergey.
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    color: { type: String, required: true, match: [HEX_COLOR, 'Цвет должен быть в формате #RRGGBB'] },
    soft: { type: String, required: true, match: [HEX_COLOR, 'Цвет должен быть в формате #RRGGBB'] },
    ink: { type: String, required: true, match: [HEX_COLOR, 'Цвет должен быть в формате #RRGGBB'] },
    image: { type: String, required: true },
    experience: { type: String, default: '' },
    bio: { type: String, default: '' },
    quote: { type: String, default: '' },
    phoneLabel: { type: String, default: '' },
    phoneHref: { type: String, default: '' },
    email: { type: String, default: '' },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const Curator = mongoose.model('Curator', curatorSchema);
