import { CAT_DECOR_CATALOG } from './search.ts';
import type { CatDecorId, CatOutfit, UserProfile } from '@/types/catyboard';

export type WardrobeSlotId = 'head' | 'face' | 'body' | 'neck' | 'prop';
export type WardrobeStyleTag = 'unisex' | 'masc' | 'fem';

export interface WardrobeItemMeta {
  id: string;
  slot: WardrobeSlotId;
  label: string;
  emoji: string;
  styleTag: WardrobeStyleTag;
  primaryHex: string;
  secondaryHex?: string;
  costFish: number;
  /** Set true once matching .webp renders are placed in public/cat-closet/{thumb,front,back45}/{slot}/{id}.webp */
  hasBlenderSprite?: boolean;
}

export function getBlenderSpriteUrl(
  view: 'thumb' | 'front' | 'back45',
  slot: WardrobeSlotId | 'window',
  id: string
): string {
  return `/cat-closet/${view}/${slot}/${id}.webp`;
}

export const DEFAULT_CAT_OUTFIT: CatOutfit = {
  head: 'none',
  face: 'none',
  body: 'none',
  neck: 'none',
  prop: 'none',
  furHex: '#f5efe6',
};

export const DEFAULT_PARTNER_CAT_OUTFIT: CatOutfit = {
  head: 'none',
  face: 'none',
  body: 'none',
  neck: 'none',
  prop: 'none',
  furHex: '#f2c089',
};

export const CAT_FUR_SWATCHES: {
  id: string;
  label: string;
  hex: string;
  earHex: string;
}[] = [
  { id: 'cream', label: 'Trắng Kem', hex: '#f5efe6', earHex: '#f0b6bc' },
  { id: 'ginger', label: 'Cam Mật', hex: '#f2c089', earHex: '#e8988e' },
  { id: 'mocha', label: 'Nâu Latte', hex: '#c8a382', earHex: '#e3a5a8' },
  { id: 'smoke', label: 'Xám Khói', hex: '#b7bec8', earHex: '#e5aeb8' },
  { id: 'tuxedo', label: 'Đen Mun', hex: '#3d3c42', earHex: '#d98c9a' },
  { id: 'sakura', label: 'Hồng Sữa', hex: '#f7dce2', earHex: '#e89aa8' },
];

export const WARDROBE_ITEMS: WardrobeItemMeta[] = [
  // HEAD (15)
  { id: 'none', slot: 'head', label: 'Để tự nhiên', emoji: '🐾', styleTag: 'unisex', primaryHex: '#e5dfd5', costFish: 0 },
  { id: 'beret', slot: 'head', label: 'Mũ Beret Họa Sĩ', emoji: '🎨', styleTag: 'unisex', primaryHex: '#b85d43', secondaryHex: '#5c2c1d', costFish: 0 },
  { id: 'sprout-clip', slot: 'head', label: 'Mầm Cây Nhỏ Xinh', emoji: '🌱', styleTag: 'unisex', primaryHex: '#6ab859', secondaryHex: '#458237', costFish: 3 },
  { id: 'beanie', slot: 'head', label: 'Mũ Len Đà Lạt', emoji: '🧶', styleTag: 'unisex', primaryHex: '#5d8a68', secondaryHex: '#3f6348', costFish: 4 },
  { id: 'cap', slot: 'head', label: 'Mũ Lưỡi Trai', emoji: '🧢', styleTag: 'masc', primaryHex: '#3d6b8c', secondaryHex: '#25445c', costFish: 4 },
  { id: 'ribbon', slot: 'head', label: 'Nơ Ruy Băng Lụa', emoji: '🎀', styleTag: 'fem', primaryHex: '#e07a8c', secondaryHex: '#b34b5e', costFish: 4 },
  { id: 'velvet-headband', slot: 'head', label: 'Bờm Nhung Đỏ', emoji: '❤️', styleTag: 'fem', primaryHex: '#a82c3e', secondaryHex: '#f5d6dc', costFish: 4 },
  { id: 'daisy-clip', slot: 'head', label: 'Hoa Cúc Cài Tai', emoji: '🌼', styleTag: 'fem', primaryHex: '#ffffff', secondaryHex: '#f2be42', costFish: 4 },
  { id: 'non-la', slot: 'head', label: 'Nón Lá Việt Nam', emoji: '🌾', styleTag: 'unisex', primaryHex: '#ebd5a7', secondaryHex: '#c95f6b', costFish: 5 },
  { id: 'headphones', slot: 'head', label: 'Tai Nghe Lofi', emoji: '🎧', styleTag: 'unisex', primaryHex: '#4a5568', secondaryHex: '#88b3cf', costFish: 5 },
  { id: 'bear-hood', slot: 'head', label: 'Mũ Trùm Tai Gấu', emoji: '🧸', styleTag: 'unisex', primaryHex: '#a6744c', secondaryHex: '#ebd4be', costFish: 6 },
  { id: 'bunny-ears', slot: 'head', label: 'Băng Đô Tai Thỏ', emoji: '🐰', styleTag: 'fem', primaryHex: '#fff5f7', secondaryHex: '#f2aebc', costFish: 6 },
  { id: 'straw-hat', slot: 'head', label: 'Mũ Cói Mùa Hè', emoji: '👒', styleTag: 'fem', primaryHex: '#e8cb8e', secondaryHex: '#c95f6b', costFish: 6 },
  { id: 'crown', slot: 'head', label: 'Vương Miện Nhỏ', emoji: '👑', styleTag: 'unisex', primaryHex: '#f0c24f', secondaryHex: '#d95b6c', costFish: 8 },
  { id: 'wizard-hat', slot: 'head', label: 'Mũ Phù Thủy Sao', emoji: '🌙', styleTag: 'unisex', primaryHex: '#4e3d73', secondaryHex: '#f2cf66', costFish: 8 },

  // FACE (11)
  { id: 'none', slot: 'face', label: 'Mặt mộc', emoji: '😺', styleTag: 'unisex', primaryHex: '#e5dfd5', costFish: 0 },
  { id: 'round-glasses', slot: 'face', label: 'Kính Tròn Tri Thức', emoji: '👓', styleTag: 'unisex', primaryHex: '#594433', costFish: 0 },
  { id: 'blush-cheeks', slot: 'face', label: 'Má Hồng Đào', emoji: '🍑', styleTag: 'fem', primaryHex: '#f299a9', costFish: 3 },
  { id: 'whisker-freckles', slot: 'face', label: 'Tàn Nhang Nắng Ấm', emoji: '☀️', styleTag: 'fem', primaryHex: '#c97b63', costFish: 3 },
  { id: 'star-cheek', slot: 'face', label: 'Sticker Sao Má', emoji: '⭐', styleTag: 'unisex', primaryHex: '#f2c44e', costFish: 3 },
  { id: 'bandaid', slot: 'face', label: 'Băng Cá Nhân Ngầu', emoji: '🩹', styleTag: 'masc', primaryHex: '#e8c39e', costFish: 4 },
  { id: 'square-glasses', slot: 'face', label: 'Kính Gọng Vuông Retro', emoji: '🕶️', styleTag: 'masc', primaryHex: '#2d2a28', secondaryHex: '#d9b382', costFish: 4 },
  { id: 'sleep-mask', slot: 'face', label: 'Bịt Mắt Ngủ Mây Xanh', emoji: '💤', styleTag: 'unisex', primaryHex: '#9cc2e6', secondaryHex: '#ffffff', costFish: 4 },
  { id: 'sunglasses', slot: 'face', label: 'Kính Râm Đen', emoji: '🕶️', styleTag: 'masc', primaryHex: '#242429', secondaryHex: '#d4af37', costFish: 5 },
  { id: 'heart-glasses', slot: 'face', label: 'Kính Trái Tim Hồng', emoji: '🩷', styleTag: 'fem', primaryHex: '#e36b84', costFish: 5 },
  { id: 'monocle', slot: 'face', label: 'Kính Đơn Quý Tộc', emoji: '🧐', styleTag: 'masc', primaryHex: '#d9a441', costFish: 6 },

  // BODY / CLOTHES (19)
  { id: 'none', slot: 'body', label: 'Lông tự nhiên', emoji: '🐾', styleTag: 'unisex', primaryHex: '#e5dfd5', costFish: 0 },
  { id: 'hoodie-cream', slot: 'body', label: 'Áo Hoodie Kem Ấm', emoji: '🧥', styleTag: 'unisex', primaryHex: '#ede1cf', secondaryHex: '#b89b78', costFish: 0 },
  { id: 'sweater-sage', slot: 'body', label: 'Áo Len Cổ Lọ Xanh', emoji: '🧶', styleTag: 'unisex', primaryHex: '#6a9978', secondaryHex: '#4b7357', costFish: 5 },
  { id: 'cardigan-preppy', slot: 'body', label: 'Cardigan Len Hàn Quốc', emoji: '🧥', styleTag: 'unisex', primaryHex: '#e8d5b7', secondaryHex: '#6e4f3a', costFish: 5 },
  { id: 'shirt-tie', slot: 'body', label: 'Sơ Mi Cà Vạt Nam Sinh', emoji: '👔', styleTag: 'masc', primaryHex: '#f7f9fc', secondaryHex: '#355c7d', costFish: 5 },
  { id: 'denim-overalls', slot: 'body', label: 'Yếm Jean Năng Động', emoji: '👖', styleTag: 'unisex', primaryHex: '#5279a8', secondaryHex: '#fff3c4', costFish: 5 },
  { id: 'floral-dress', slot: 'body', label: 'Váy Yếm Hoa Nhí', emoji: '👗', styleTag: 'fem', primaryHex: '#f2afc1', secondaryHex: '#fff5f7', costFish: 5 },
  { id: 'sailor-top', slot: 'body', label: 'Áo Thủy Thủ', emoji: '⚓', styleTag: 'unisex', primaryHex: '#ffffff', secondaryHex: '#345980', costFish: 6 },
  { id: 'varsity-jacket', slot: 'body', label: 'Áo Khoác Bóng Chày', emoji: '⚾', styleTag: 'masc', primaryHex: '#2e4a7d', secondaryHex: '#f7f4ed', costFish: 6 },
  { id: 'bomber-olive', slot: 'body', label: 'Áo Khoác Bomber', emoji: '🪖', styleTag: 'masc', primaryHex: '#556b4d', secondaryHex: '#d9cbb8', costFish: 6 },
  { id: 'bee-onesie', slot: 'body', label: 'Đồ Ngủ Ong Vàng', emoji: '🐝', styleTag: 'unisex', primaryHex: '#f2c138', secondaryHex: '#33291e', costFish: 6 },
  { id: 'ao-dai-tet', slot: 'body', label: 'Áo Dài Đỏ Gấm', emoji: '🧧', styleTag: 'fem', primaryHex: '#c83e4d', secondaryHex: '#f5d37a', costFish: 7 },
  { id: 'ao-dai-mint', slot: 'body', label: 'Áo Dài Nam Xanh Ngọc', emoji: '🎋', styleTag: 'masc', primaryHex: '#3e7a8c', secondaryHex: '#e8f2f5', costFish: 7 },
  { id: 'kimono-sakura', slot: 'body', label: 'Yukata Hoa Anh Đào', emoji: '🌸', styleTag: 'fem', primaryHex: '#f7cbd6', secondaryHex: '#c95b76', costFish: 7 },
  { id: 'dino-pajama', slot: 'body', label: 'Pijama Khủng Long', emoji: '🦖', styleTag: 'unisex', primaryHex: '#7cc48e', secondaryHex: '#e8f7ec', costFish: 7 },
  { id: 'lolita-maid', slot: 'body', label: 'Váy Ren Nơ Tiểu Thư', emoji: '🎀', styleTag: 'fem', primaryHex: '#38343e', secondaryHex: '#fff7fa', costFish: 8 },
  { id: 'tuxedo', slot: 'body', label: 'Vest Tuxedo Lịch Lãm', emoji: '🤵', styleTag: 'masc', primaryHex: '#2b2d38', secondaryHex: '#ffffff', costFish: 8 },
  { id: 'velvet-gown', slot: 'body', label: 'Đầm Nhung Đỏ Rượu', emoji: '💃', styleTag: 'fem', primaryHex: '#9e3346', secondaryHex: '#f5d6dc', costFish: 8 },
  { id: 'royal-cape', slot: 'body', label: 'Áo Choàng Hoàng Gia', emoji: '👑', styleTag: 'unisex', primaryHex: '#8c2d3c', secondaryHex: '#f5e6c8', costFish: 10 },

  // NECK (9)
  { id: 'none', slot: 'neck', label: 'Không đeo cổ', emoji: '➖', styleTag: 'unisex', primaryHex: '#e5dfd5', costFish: 0 },
  { id: 'red-scarf', slot: 'neck', label: 'Khăn Len Đỏ Ấm', emoji: '🧣', styleTag: 'unisex', primaryHex: '#c44747', secondaryHex: '#8f2c2c', costFish: 0 },
  { id: 'gold-bell', slot: 'neck', label: 'Vòng Cổ Chuông Vàng', emoji: '🔔', styleTag: 'unisex', primaryHex: '#3d7099', secondaryHex: '#f2c14e', costFish: 4 },
  { id: 'bandana', slot: 'neck', label: 'Khăn Bandana Cam', emoji: '🏕️', styleTag: 'masc', primaryHex: '#d97a43', secondaryHex: '#faf0e4', costFish: 4 },
  { id: 'plaid-scarf', slot: 'neck', label: 'Khăn Choàng Caro Ấm', emoji: '🧣', styleTag: 'unisex', primaryHex: '#c99b68', secondaryHex: '#7a2e2e', costFish: 5 },
  { id: 'silver-fish', slot: 'neck', label: 'Dây Chuyền Cá Bạc', emoji: '🐟', styleTag: 'masc', primaryHex: '#cfd8e3', secondaryHex: '#6b8299', costFish: 5 },
  { id: 'bowtie', slot: 'neck', label: 'Nơ Cổ Lịch Thiệp', emoji: '🎀', styleTag: 'masc', primaryHex: '#333745', secondaryHex: '#b84b5c', costFish: 5 },
  { id: 'pearl-collar', slot: 'neck', label: 'Chuỗi Ngọc Trai', emoji: '📿', styleTag: 'fem', primaryHex: '#fffcf5', secondaryHex: '#e6dcc8', costFish: 5 },
  { id: 'heart-choker', slot: 'neck', label: 'Vòng Cổ Trái Tim', emoji: '💗', styleTag: 'fem', primaryHex: '#e3768e', secondaryHex: '#fff0f3', costFish: 5 },

  // PROP / BACKPACK (12)
  { id: 'none', slot: 'prop', label: 'Tay không', emoji: '🐾', styleTag: 'unisex', primaryHex: '#e5dfd5', costFish: 0 },
  { id: 'boba-tea', slot: 'prop', label: 'Ly Trà Sữa Trân Châu', emoji: '🧋', styleTag: 'unisex', primaryHex: '#dfb995', secondaryHex: '#4a3222', costFish: 0 },
  { id: 'iced-coffee', slot: 'prop', label: 'Ly Cà Phê Sữa Đá', emoji: '☕', styleTag: 'masc', primaryHex: '#6e472b', secondaryHex: '#f5ebe0', costFish: 4 },
  { id: 'taiyaki', slot: 'prop', label: 'Bánh Cá Taiyaki', emoji: '🐟', styleTag: 'unisex', primaryHex: '#db984c', secondaryHex: '#8c5620', costFish: 4 },
  { id: 'school-bag', slot: 'prop', label: 'Balo Da Đi Học', emoji: '🎒', styleTag: 'unisex', primaryHex: '#9c623e', secondaryHex: '#d9a441', costFish: 5 },
  { id: 'tulip-bouquet', slot: 'prop', label: 'Bó Hoa Tulip Hồng', emoji: '🌷', styleTag: 'fem', primaryHex: '#eb7c96', secondaryHex: '#5b8c64', costFish: 5 },
  { id: 'retro-camera', slot: 'prop', label: 'Máy Ảnh Film Cổ Điển', emoji: '📷', styleTag: 'masc', primaryHex: '#3a3d42', secondaryHex: '#c9a26b', costFish: 6 },
  { id: 'duck-bag', slot: 'prop', label: 'Balo Vịt Vàng', emoji: '🐤', styleTag: 'fem', primaryHex: '#f5ca3c', secondaryHex: '#e87a38', costFish: 6 },
  { id: 'peach-blossom', slot: 'prop', label: 'Cành Đào Xuân', emoji: '🌸', styleTag: 'unisex', primaryHex: '#f28ca6', secondaryHex: '#6e4730', costFish: 6 },
  { id: 'acoustic-guitar', slot: 'prop', label: 'Đàn Guitar Gỗ', emoji: '🎸', styleTag: 'masc', primaryHex: '#b87642', secondaryHex: '#593418', costFish: 7 },
  { id: 'star-wand', slot: 'prop', label: 'Đũa Phép Ánh Sao', emoji: '🪄', styleTag: 'fem', primaryHex: '#f2c94c', secondaryHex: '#e07a9a', costFish: 7 },
  { id: 'angel-wings', slot: 'prop', label: 'Đôi Cánh Thiên Thần', emoji: '🪽', styleTag: 'fem', primaryHex: '#ffffff', secondaryHex: '#dbe9f5', costFish: 9 },
];

export interface OutfitPreset {
  id: string;
  label: string;
  outfit: Omit<CatOutfit, 'furHex'>;
}

export const OUTFIT_PRESETS: OutfitPreset[] = [
  {
    id: 'cozy-starter',
    label: 'Họa Sĩ Trà Sữa',
    outfit: {
      head: 'beret',
      face: 'round-glasses',
      body: 'hoodie-cream',
      neck: 'red-scarf',
      prop: 'boba-tea',
    },
  },
  {
    id: 'tet-muse',
    label: 'Du Xuân Áo Dài',
    outfit: {
      head: 'non-la',
      face: 'blush-cheeks',
      body: 'ao-dai-tet',
      neck: 'pearl-collar',
      prop: 'peach-blossom',
    },
  },
  {
    id: 'korean-campus',
    label: 'Sinh Viên Hàn Quốc',
    outfit: {
      head: 'sprout-clip',
      face: 'square-glasses',
      body: 'cardigan-preppy',
      neck: 'plaid-scarf',
      prop: 'retro-camera',
    },
  },
  {
    id: 'varsity-ace',
    label: 'Đội Trưởng Bóng Chày',
    outfit: {
      head: 'cap',
      face: 'bandaid',
      body: 'varsity-jacket',
      neck: 'silver-fish',
      prop: 'iced-coffee',
    },
  },
  {
    id: 'lofi-boy',
    label: 'Nam Sinh Lofi',
    outfit: {
      head: 'headphones',
      face: 'round-glasses',
      body: 'shirt-tie',
      neck: 'none',
      prop: 'iced-coffee',
    },
  },
  {
    id: 'dalat-muse',
    label: 'Nàng Thơ Đà Lạt',
    outfit: {
      head: 'beret',
      face: 'blush-cheeks',
      body: 'floral-dress',
      neck: 'pearl-collar',
      prop: 'tulip-bouquet',
    },
  },
  {
    id: 'cool-boss',
    label: 'Tổng Tài Ngầu',
    outfit: {
      head: 'none',
      face: 'sunglasses',
      body: 'tuxedo',
      neck: 'bowtie',
      prop: 'iced-coffee',
    },
  },
  {
    id: 'boba-princess',
    label: 'Công Chúa Trà Sữa',
    outfit: {
      head: 'crown',
      face: 'heart-glasses',
      body: 'velvet-gown',
      neck: 'heart-choker',
      prop: 'boba-tea',
    },
  },
  {
    id: 'bee-nap',
    label: 'Ong Vàng Ngủ Ngoan',
    outfit: {
      head: 'bear-hood',
      face: 'sleep-mask',
      body: 'bee-onesie',
      neck: 'none',
      prop: 'duck-bag',
    },
  },
  {
    id: 'cozy-sleep',
    label: 'Trùm Chăn Ngủ Ngoan',
    outfit: {
      head: 'beanie',
      face: 'star-cheek',
      body: 'dino-pajama',
      neck: 'red-scarf',
      prop: 'taiyaki',
    },
  },
  {
    id: 'street-camper',
    label: 'Dạo Phố Cuối Tuần',
    outfit: {
      head: 'cap',
      face: 'whisker-freckles',
      body: 'denim-overalls',
      neck: 'bandana',
      prop: 'acoustic-guitar',
    },
  },
];

export function makeWardrobeItemKey(slot: WardrobeSlotId, id: string): string {
  return `${slot}.${id}`;
}

export function makeDecorItemKey(decorId: string): string {
  return `decor.${decorId}`;
}

/**
 * Returns all permanently unlocked item keys (`slot.id` and `decor.id`) along with total fish spent.
 * Backward-compatible: items already worn in `outfit1`/`outfit2` or already active in `activeDecor`
 * are treated as grandfathered/owned without charging fish!
 */
export function getClosetUnlockState(
  profile: Pick<UserProfile, 'activeDecor'>,
  totalEarnedFish: number
): {
  unlockedKeys: Set<string>;
  spentFish: number;
  availableFish: number;
} {
  const decorList = profile.activeDecor ?? [];
  const unlockedKeys = new Set<string>();

  // 1. Free starter items (costFish === 0)
  for (const item of WARDROBE_ITEMS) {
    if (item.costFish <= 0) {
      unlockedKeys.add(makeWardrobeItemKey(item.slot, item.id));
    }
  }
  for (const dec of CAT_DECOR_CATALOG) {
    if (dec.fishCost <= 0) {
      unlockedKeys.add(makeDecorItemKey(dec.id));
    }
  }

  // 2. Explicitly purchased `unlocked:...` tokens -> sum their cost
  const purchasedKeys = new Set<string>();
  for (const raw of decorList) {
    if (typeof raw === 'string' && raw.startsWith('unlocked:')) {
      const key = raw.slice('unlocked:'.length);
      if (key) {
        purchasedKeys.add(key);
        unlockedKeys.add(key);
      }
    }
  }

  let spentFish = 0;
  for (const key of purchasedKeys) {
    if (key.startsWith('decor.')) {
      const decId = key.slice('decor.'.length);
      const foundDec = CAT_DECOR_CATALOG.find((d) => d.id === decId);
      if (foundDec && foundDec.fishCost > 0) {
        spentFish += foundDec.fishCost;
      }
    } else {
      const dotIdx = key.indexOf('.');
      if (dotIdx > 0) {
        const slot = key.slice(0, dotIdx) as WardrobeSlotId;
        const id = key.slice(dotIdx + 1);
        const foundItem = WARDROBE_ITEMS.find(
          (w) => w.slot === slot && w.id === id
        );
        if (foundItem && foundItem.costFish > 0) {
          spentFish += foundItem.costFish;
        }
      }
    }
  }

  // 3. Grandfather any pre-existing active window decor or equipped outfits (0 extra cost)
  for (const dec of CAT_DECOR_CATALOG) {
    if (decorList.includes(dec.id)) {
      unlockedKeys.add(makeDecorItemKey(dec.id));
    }
  }
  if (decorList.includes('cozy-beanie')) {
    unlockedKeys.add(makeWardrobeItemKey('head', 'beanie'));
  }
  for (const slotIdx of [1, 2] as const) {
    const eq = getCatOutfitFromProfile(profile, slotIdx);
    for (const slot of ['head', 'face', 'body', 'neck', 'prop'] as WardrobeSlotId[]) {
      if (eq[slot] && eq[slot] !== 'none') {
        unlockedKeys.add(makeWardrobeItemKey(slot, eq[slot]));
      }
    }
  }

  const availableFish = Math.max(0, totalEarnedFish - spentFish);
  return { unlockedKeys, spentFish, availableFish };
}

export function withUnlockedClosetKey(
  activeDecor: CatDecorId[] | undefined,
  key: string
): CatDecorId[] {
  const token: CatDecorId = `unlocked:${key}`;
  const list = activeDecor ?? [];
  if (list.includes(token)) return list;
  return [...list, token];
}

export function encodeCatOutfitToken(
  slotIndex: 1 | 2,
  outfit: CatOutfit
): CatDecorId {
  const fur = (
    outfit.furHex || (slotIndex === 1 ? '#f5efe6' : '#f2c089')
  ).replace(/[^#a-zA-Z0-9]/g, '');
  return `outfit${slotIndex}:${outfit.head || 'none'}:${outfit.face || 'none'}:${outfit.body || 'none'}:${outfit.neck || 'none'}:${outfit.prop || 'none'}:${fur}`;
}

export function decodeCatOutfitToken(
  rawToken: string | undefined,
  slotIndex: 1 | 2 = 1
): CatOutfit {
  const fallback =
    slotIndex === 1 ? DEFAULT_CAT_OUTFIT : DEFAULT_PARTNER_CAT_OUTFIT;
  if (!rawToken || !rawToken.startsWith(`outfit${slotIndex}:`)) {
    return { ...fallback };
  }
  const [, head, face, body, neck, prop, furHex] = rawToken.split(':');
  return {
    head: head || 'none',
    face: face || 'none',
    body: body || 'none',
    neck: neck || 'none',
    prop: prop || 'none',
    furHex: furHex || fallback.furHex,
  };
}

export function getCatOutfitFromProfile(
  profile: Pick<UserProfile, 'activeDecor'>,
  slotIndex: 1 | 2 = 1
): CatOutfit {
  const prefix = `outfit${slotIndex}:`;
  const token = (profile.activeDecor ?? []).find(
    (d) => typeof d === 'string' && d.startsWith(prefix)
  );
  return decodeCatOutfitToken(token, slotIndex);
}

export function withUpdatedCatOutfit(
  activeDecor: CatDecorId[] | undefined,
  slotIndex: 1 | 2,
  outfit: CatOutfit
): CatDecorId[] {
  const prefix = `outfit${slotIndex}:`;
  const cleaned = (activeDecor ?? []).filter(
    (d) => !(typeof d === 'string' && d.startsWith(prefix))
  );
  return [...cleaned, encodeCatOutfitToken(slotIndex, outfit)];
}

export function randomizeCatOutfit(
  currentFurHex?: string,
  unlockedKeys?: Set<string>
): CatOutfit {
  const pick = (slot: WardrobeSlotId) => {
    const options = WARDROBE_ITEMS.filter(
      (i) =>
        i.slot === slot &&
        (!unlockedKeys || unlockedKeys.has(makeWardrobeItemKey(slot, i.id)))
    );
    return options[Math.floor(Math.random() * options.length)]?.id || 'none';
  };
  const fur =
    currentFurHex ||
    CAT_FUR_SWATCHES[Math.floor(Math.random() * CAT_FUR_SWATCHES.length)].hex;
  return {
    head: pick('head'),
    face: pick('face'),
    body: pick('body'),
    neck: pick('neck'),
    prop: pick('prop'),
    furHex: fur,
  };
}

export function getWardrobeItem(
  slot: WardrobeSlotId,
  id: string
): WardrobeItemMeta | undefined {
  return WARDROBE_ITEMS.find((item) => item.slot === slot && item.id === id);
}
