export type Artwork = {
  id: number;
  title: string;
  slug: string;
  category: string;
  medium: string;
  size: string;
  description: string;
  price: string;
  isFeatured: boolean;
  isDigital: boolean;
  r2DigitalFileKey: string | null;
  isVisible: boolean;
  archivedAt: string | null;
};

export type Order = {
  id: number;
  paystackReference: string;
  customerEmail: string;
  totalAmount: string;
  currency: string;
  status: string;
  orderType: string;
  shippingStatus: string;
};

export type Commission = {
  id: number;
  customerName: string;
  email: string;
  phone: string | null;
  subjectType: string;
  budgetEstimate: number;
  status: string;
};

export type Reel = {
  id: number;
  title: string;
  slug: string;
  r2VideoKey: string;
  r2VideoUrl: string;
  artworkId: number | null;
  isVisible: boolean;
  archivedAt: string | null;
  sortOrder: number;
  createdAt: string;
};

export type DashboardData = {
  stats: { revenue: number; paidOrders: number; downloads: number };
  analytics: {
    revenueByDay: { label: string; revenue: number }[];
    topSelling: { name: string; quantity: number }[];
  };
  orders: Order[];
  commissions: Commission[];
  artworks: Artwork[];
  reels: Reel[];
};
