export type TreeTheme = 'mai' | 'dao' | 'quat';

export type OrnamentType =
  | 'lixi'
  | 'thoi_vang'
  | 'cau_doi'
  | 'den_long'
  | 'phao_hoa'
  | 'dong_tien'
  | 'mai_flower'
  | 'dao_flower';

export type TreeOwner = {
  _id?: string;
  fullName?: string;
  username?: string;
  avatar?: string;
};

export type TreeDetail = {
  _id: string;
  ownerId: TreeOwner | string;
  year: number;
  name: string;
  theme: TreeTheme;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt?: string;
  updatedAt?: string;
};

export type TreeGift = {
  _id: string;
  treeId: string;
  sender?: TreeOwner;
  receiverId?: string;
  theme?: string;
  ornamentType: OrnamentType;
  isOpened: boolean;
  openedAt?: string | null;
  createdAt: string;
  content?: string;
  contentsUnlocked?: boolean;
};

export const ORNAMENT_LABELS: Record<OrnamentType, { label: string; icon: string }> = {
  lixi: { label: 'Bao Lì Xì', icon: '🧧' },
  thoi_vang: { label: 'Thỏi Vàng', icon: '🪙' },
  cau_doi: { label: 'Câu Đối Đỏ', icon: '📜' },
  den_long: { label: 'Đèn Lồng', icon: '🏮' },
  phao_hoa: { label: 'Dây Pháo', icon: '🧨' },
  dong_tien: { label: 'Tiền May Mắn', icon: '💰' },
  mai_flower: { label: 'Cành Mai', icon: '🌼' },
  dao_flower: { label: 'Cành Đào', icon: '🌸' },
};
