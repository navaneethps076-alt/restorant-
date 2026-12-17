export type MenuCategory = 'coffee' | 'bakery' | 'mains' | 'desserts';

export interface MenuItem {
  id: number;
  slug: string;
  name: string;
  category: MenuCategory;
  category_label: string;
  price: number;
  description: string;
  long_description: string;
  image_url: string;
  prep_time: string;
  rating: number;
  serving: string;
  stock_qty: number;
  min_stock: number;
  is_signature: number;
  is_available: number;
  created_at: string;
}

export type OrderStatus = 'pending' | 'approved' | 'completed' | 'rejected';
export type PaymentStatus = 'paid' | 'unpaid';

export interface OrderItem {
  id: number;
  order_id: number;
  menu_item_id: number | null;
  item_name: string;
  item_image: string;
  unit_price: number;
  quantity: number;
}

export interface Order {
  id: number;
  order_number: number;
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  payment_method: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  subtotal: number;
  tax: number;
  total: number;
  created_at: string;
  items: OrderItem[];
}

export interface Review {
  id: number;
  guest_name: string;
  item_name: string;
  rating: number;
  comment: string;
  avatar_url: string;
  verified: number;
  created_at: string;
}

export interface CartItem {
  menuItemId: number;
  slug: string;
  name: string;
  price: number;
  image_url: string;
  quantity: number;
}
