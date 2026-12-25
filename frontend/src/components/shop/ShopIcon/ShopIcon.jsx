import {
  Bed,
  Bone,
  Cat,
  Dog,
  HeartHandshake,
  Home,
  Package,
  PawPrint,
  ShieldPlus,
  Stethoscope,
  Syringe,
  Utensils,
} from 'lucide-react';

const ICONS = {
  Bed,
  Bone,
  Cat,
  Dog,
  HeartHandshake,
  Home,
  Package,
  PawPrint,
  ShieldPlus,
  Stethoscope,
  Syringe,
  Utensils,
};

/** Иконка позиции магазина по строковому имени из API. */
export function ShopIcon({ name, ...rest }) {
  const Icon = ICONS[name] ?? PawPrint;
  return <Icon {...rest} />;
}
