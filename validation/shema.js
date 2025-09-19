import { Schema, model } from "mongoose";

// Категории
const CategorySchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

CategorySchema.index({ name: 1 }, { unique: true });
CategorySchema.index({ slug: 1 }, { unique: true });

export const Category = model("Category", CategorySchema);

// Продукты
const ProductSchema = new Schema(
  {
    name: { type: String, required: true },
    brand: { type: String, required: true },
    category: { type: Schema.Types.ObjectId, ref: "Category" },
    price: { type: Number, required: true },
  },
  { timestamps: true }
);

// индексы для поиска
ProductSchema.index({ name: "text", brand: "text" });
ProductSchema.index({ category: 1 });
ProductSchema.index({ brand: 1 });
ProductSchema.index({ price: 1 });

export const Product = model("Product", ProductSchema);

// Пользователи
const UserSchema = new Schema(
  {
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
  },
  { timestamps: true }
);

UserSchema.index({ email: 1 }, { unique: true });

export const User = model("User", UserSchema);

// Заказы
const OrderSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    items: [{ productId: { type: Schema.Types.ObjectId, ref: "Product" }, quantity: Number }],
  },
  { timestamps: true }
);

OrderSchema.index({ userId: 1 });

export const Order = model("Order", OrderSchema);

// Корзина
const CartItemSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    productId: { type: Schema.Types.ObjectId, ref: "Product" },
    quantity: { type: Number, default: 1 },
  },
  { timestamps: true }
);

CartItemSchema.index({ userId: 1 });

export const CartItem = model("CartItem", CartItemSchema);
