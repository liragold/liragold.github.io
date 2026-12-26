export type MetalCategory = 'all' | 'gold_9_18k' | 'gold_22k' | 'silver_925';
export type StoreCategoryFilter =
  | 'all'
  | 'korean'
  | 'ring_men'
  | 'ring_women'
  | 'chain_men'
  | 'chain_women'
  | 'bracelet_kangan'
  | 'earring_nosepin'
  | 'silver_payal'
  | 'silver_essentials';
export type FranchiseTier = 'direct' | 'pickup' | 'city' | 'district' | 'state';
export type OrderStatus = 'confirmed' | 'preparing' | 'ready_pickup' | 'delivered' | 'cancelled';
export type AppTab = 'store' | 'plan' | 'team' | 'franchise' | 'account';
export type PlanLang = 'hinglish' | 'english';

export interface JewelleryProduct {
  id: string;
  sku: string;
  name: string;
  category: Exclude<MetalCategory, 'all'>;
  categoryLabel: string;
  purity: string;
  hallmark: string;
  grossWeightG: number;
  netWeightG: number;
  stoneWeightG?: number;
  metalRatePerG: number;
  makingChargePct: number;
  description: string;
  dimensions: string;
  image?: string;
  motif?: 'ring' | 'chain' | 'coin' | 'earring' | 'nosepin' | 'bracelet' | 'watch' | 'pen' | 'bottle' | 'bangle' | 'bichiya';
  gender?: 'Men' | 'Women' | 'Unisex';
  productType?: 'ring' | 'chain' | 'bracelet' | 'bangle' | 'earring' | 'nosepin' | 'necklace' | 'pendant' | 'watch' | 'silver_gift' | 'payal' | 'bichiya';
  collectionStyle?: 'korean' | 'heritage';
  inStock: boolean;
  tag?: string;
}

export interface CartItem {
  product: JewelleryProduct;
  quantity: number;
}

export interface UserProfile {
  uid: string;
  partnerId: string;
  displayName: string;
  email: string;
  sponsorCode: string;
  placementLeg: 'left' | 'right';
  selfBuyTotal: number;
  lifetimeCap: number;
  dailyCap: number;
  earnedToday: number;
  totalEarned: number;
  leftBV: number;
  rightBV: number;
  carryLeftBV: number;
  carryRightBV: number;
  directCount: number;
  selectedHubId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderRecord {
  orderId: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
  hubId: string;
  hubName: string;
  paymentMethod: 'cod_hub' | 'upi_verified' | 'gateway_online';
  sponsorCode: string;
  placementLeg: 'left' | 'right';
  subtotal: number;
  gstAmount: number;
  deliveryFee: number;
  totalAmount: number;
  capAdded: number;
  bvAdded: number;
  itemsSummary: string[];
  status: OrderStatus;
  deliveryCode: string;
  deliveryVerified: boolean;
  paymentRef?: string;
  paymentVerified?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TeamNode {
  nodeId: string;
  ownerId: string;
  partnerName: string;
  partnerCode: string;
  parentCode: string;
  leg: 'left' | 'right';
  depth: number;
  orderValue: number;
  bvValue: number;
  createdAt?: unknown;
}

export interface CommissionLog {
  logId: string;
  ownerId: string;
  type: 'matching' | 'direct' | 'level' | 'self_cap';
  note: string;
  rawAmount: number;
  capApplied: number;
  paidAmount: number;
  carryForwardBV: number;
  createdAt?: unknown;
}

export interface FranchiseHub {
  hubId: string;
  name: string;
  tier: FranchiseTier;
  city: string;
  state: string;
  pincode: string;
  hours: string;
  marginPct: number;
  active: boolean;
}

export interface FranchiseApplication {
  appId: string;
  applicantId: string;
  applicantName: string;
  phone: string;
  email: string;
  city: string;
  state: string;
  pincode: string;
  tier: FranchiseTier;
  investmentReady: number;
  notes: string;
  status: 'pending' | 'reviewing' | 'approved' | 'rejected';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type KycStatus = 'pending' | 'verified' | 'rejected';

export interface KycRecord {
  uid: string;
  partnerId: string;
  fullName: string;
  email: string;
  phone: string;
  panNumber: string;
  aadhaarLast4: string;
  bankAccount: string;
  ifscCode: string;
  upiId: string;
  city: string;
  status: KycStatus;
  adminNote: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}
