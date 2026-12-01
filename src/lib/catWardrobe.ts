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
  costFish?: number;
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
  furHex: '#f2c69d',
};

export const CAT_FUR_SWATCHES: { id: string; label: string; hex: string; earHex: string }[] = [
  { id: 'cream', label: 'Trắng Kem', hex: '#f5efe6', earHex: '#f0b6bc' },
  { id: 'ginger', label: 'Cam Mật', hex: '#f2c089', earHex: '#e8988e' },
  { id: 'mocha', label: 'Nâu Latte', hex: '#c8a382', earHex: '#e3a5a8' },
  { id: 'smoke', label: 'Xám Khói', hex: '#b7bec8', earHex: '#e5aeb8' },
  { id: 'tuxedo', label: 'Đen Mun', hex: '#3d3c42', earHex: '#d98c9a' },
  { id: 'sakura', label: 'Hồng Sữa', hex: '#f7dce2', earHex: '#e89aa8' },
];

export const WARDROBE_ITEMS: WardrobeItemMeta[] = [
  // HEAD (10)
  { id: 'none', slot: 'head', label: 'Để tự nhiên', emoji: '🐾', styleTag: 'unisex', primaryHex: '#e5dfd5' },
  { id: 'beret', slot: 'head', label: 'Mũ Beret Họa Sĩ', emoji: '🎨', styleTag: 'unisex', primaryHex: '#b85d43', secondaryHex: '#5c2c1d' },
  { id: 'cap', slot: 'head', label: 'Mũ Lưỡi Trai', emoji: '🧢', styleTag: 'masc', primaryHex: '#3d6b8c', secondaryHex: '#25445c' },
  { id: 'ribbon', slot: 'head', label: 'Nơ Ruy Băng Lụa', emoji: '🎀', styleTag: 'fem', primaryHex: '#e07a8c', secondaryHex: '#b34b5e' },
  { id: 'bunny-ears', slot: 'head', label: 'Băng Đô Tai Thỏ', emoji: '🐰', styleTag: 'fem', primaryHex: '#fff5f7', secondaryHex: '#f2aebc' },
  { id: 'beanie', slot: 'head', label: 'Mũ Len Đà Lạt', emoji: '🧶', styleTag: 'unisex', primaryHex: '#5d8a68', secondaryHex: '#3f6348' },
  { id: 'crown', slot: 'head', label: 'Vương Miện Nhỏ', emoji: '👑', styleTag: 'unisex', primaryHex: '#f0c24f', secondaryHex: '#d95b6c' },
  { id: 'straw-hat', slot: 'head', label: 'Mũ Cói Mùa Hè', emoji: '👒', styleTag: 'fem', primaryHex: '#e8cb8e', secondaryHex: '#c95f6b' },
  { id: 'headphones', slot: 'head', label: 'Tai Nghe Lofi', emoji: '🎧', styleTag: 'unisex', primaryHex: '#4a5568', secondaryHex: '#88b3cf' },
  { id: 'daisy-clip', slot: 'head', label: 'Hoa Cúc Cài Tai', emoji: '🌼', styleTag: 'fem', primaryHex: '#ffffff', secondaryHex: '#f2be42' },
  { id: 'wizard-hat', slot: 'head', label: 'Mũ Phù Thủy Sao', emoji: '🌙', styleTag: 'unisex', primaryHex: '#4e3d73', secondaryHex: '#f2cf66' },

  // FACE (8)
  { id: 'none', slot: 'face', label: 'Mặt mộc', emoji: '😺', styleTag: 'unisex', primaryHex: '#e5dfd5' },
  { id: 'round-glasses', slot: 'face', label: 'Kính Tròn Tri Thức', emoji: '👓', styleTag: 'unisex', primaryHex: '#594433' },
  { id: 'sunglasses', slot: 'face', label: 'Kính Râm Đen Ngầu', emoji: '🕶️', styleTag: 'masc', primaryHex: '#242429', secondaryHex: '#d4af37' },
  { id: 'heart-glasses', slot: 'face', label: 'Kính Trái Tim Hồng', emoji: '🩷', styleTag: 'fem', primaryHex: '#e36b84' },
  { id: 'blush-cheeks', slot: 'face', label: 'Má Hồng Đào', emoji: '🍑', styleTag: 'fem', primaryHex: '#f299a9' },
  { id: 'bandaid', slot: 'face', label: 'Băng Cá Nhân Tinh Nghịch', emoji: '🩹', styleTag: 'masc', primaryHex: '#e8c39e' },
  { id: 'monocle', slot: 'face', label: 'Kính Đơn Quý Tộc', emoji: '🧐', styleTag: 'masc', primaryHex: '#d9a441' },
  { id: 'star-cheek', slot: 'face', label: 'Sticker Sao Má', emoji: '⭐', styleTag: 'unisex', primaryHex: '#f2c44e' },

  // BODY / CLOTHES (12 — Diverse Male / Female / Unisex)
  { id: 'none', slot: 'body', label: 'Lông tự nhiên', emoji: '🐾', styleTag: 'unisex', primaryHex: '#e5dfd5' },
  { id: 'hoodie-cream', slot: 'body', label: 'Áo Hoodie Kem Ấm', emoji: '🧥', styleTag: 'unisex', primaryHex: '#ede1cf', secondaryHex: '#b89b78' },
  { id: 'shirt-tie', slot: 'body', label: 'Sơ Mi Cà Vạt Nam Sinh', emoji: '👔', styleTag: 'masc', primaryHex: '#f7f9fc', secondaryHex: '#355c7d' },
  { id: 'floral-dress', slot: 'body', label: 'Váy Yếm Hoa Nhí', emoji: '👗', styleTag: 'fem', primaryHex: '#f2afc1', secondaryHex: '#fff5f7' },
  { id: 'tuxedo', slot: 'body', label: 'Vest Tuxedo Lịch Lãm', emoji: '🤵', styleTag: 'masc', primaryHex: '#2b2d38', secondaryHex: '#ffffff' },
  { id: 'velvet-gown', slot: 'body', label: 'Đầm Nhung Đỏ Rượu', emoji: '💃', styleTag: 'fem', primaryHex: '#9e3346', secondaryHex: '#f5d6dc' },
  { id: 'bomber-olive', slot: 'body', label: 'Áo Khoác Bomber', emoji: '🪖', styleTag: 'masc', primaryHex: '#556b4d', secondaryHex: '#d9cbb8' },
  { id: 'sweater-sage', slot: 'body', label: 'Áo Len Cổ Lọ Xanh', emoji: '🧶', styleTag: 'unisex', primaryHex: '#6a9978', secondaryHex: '#4b7357' },
  { id: 'kimono-sakura', slot: 'body', label: 'Yukata Hoa Anh Đào', emoji: '🌸', styleTag: 'fem', primaryHex: '#f7cbd6', secondaryHex: '#c95b76' },
  { id: 'sailor-top', slot: 'body', label: 'Áo Thủy Thủ', emoji: '⚓', styleTag: 'unisex', primaryHex: '#ffffff', secondaryHex: '#345980' },
  { id: 'dino-pajama', slot: 'body', label: 'Pijama Khủng Long', emoji: '🦖', styleTag: 'unisex', primaryHex: '#7cc48e', secondaryHex: '#e8f7ec' },
  { id: 'royal-cape', slot: 'body', label: 'Áo Choàng Hoàng Gia', emoji: '👑', styleTag: 'unisex', primaryHex: '#8c2d3c', secondaryHex: '#f5e6c8' },

  // NECK (8)
  { id: 'none', slot: 'neck', label: 'Không đeo cổ', emoji: '➖', styleTag: 'unisex', primaryHex: '#e5dfd5' },
  { id: 'red-scarf', slot: 'neck', label: 'Khăn Len Đỏ Ấm', emoji: '🧣', styleTag: 'unisex', primaryHex: '#c44747', secondaryHex: '#8f2c2c' },
  { id: 'gold-bell', slot: 'neck', label: 'Vòng Cổ Chuông Vàng', emoji: '🔔', styleTag: 'unisex', primaryHex: '#3d7099', secondaryHex: '#f2c14e' },
  { id: 'pearl-collar', slot: 'neck', label: 'Chuỗi Ngọc Trai', emoji: '📿', styleTag: 'fem', primaryHex: '#fffcf5', secondaryHex: '#e6dcc8' },
  { id: 'bowtie', slot: 'neck', label: 'Nơ Cổ Lịch Thiệp', emoji: '🎀', styleTag: 'masc', primaryHex: '#333745', secondaryHex: '#b84b5c' },
  { id: 'heart-choker', slot: 'neck', label: 'Vòng Cổ Trái Tim', emoji: '💗', styleTag: 'fem', primaryHex: '#e3768e', secondaryHex: '#fff0f3' },
  { id: 'bandana', slot: 'neck', label: 'Khăn Bandana Cam', emoji: '🏕️', styleTag: 'masc', primaryHex: '#d97a43', secondaryHex: '#faf0e4' },

  // PROP / BACKPACK (9)
  { id: 'none', slot: 'prop', label: 'Tay không', emoji: '🐾', styleTag: 'unisex', primaryHex: '#e5dfd5' },
  { id: 'boba-tea', slot: 'prop', label: 'Ly Trà Sữa Trân Châu', emoji: '🧋', styleTag: 'unisex', primaryHex: '#dfb995', secondaryHex: '#4a3222' },
  { id: 'acoustic-guitar', slot: 'prop', label: 'Đàn Guitar Gỗ', emoji: '🎸', styleTag: 'masc', primaryHex: '#b87642', secondaryHex: '#593418' },
  { id: 'tulip-bouquet', slot: 'prop', label: 'Bó Hoa Tulip Hồng', emoji: '🌷', styleTag: 'fem', primaryHex: '#eb7c96', secondaryHex: '#5b8c64' },
  { id: 'school-bag', slot: 'prop', label: 'Balo Da Đi Học', emoji: '🎒', styleTag: 'unisex', primaryHex: '#9c623e', secondaryHex: '#d9a441' },
  { id: 'taiyaki', slot: 'prop', label: 'Bánh Cá Taiyaki', emoji: '🐟', styleTag: 'unisex', primaryHex: '#db984c', secondaryHex: '#8c5620' },
  { id: 'iced-coffee', slot: 'prop', label: 'Ly Cà Phê Sữa Đá', emoji: '☕', styleTag: 'masc', primaryHex: '#6e472b', secondaryHex: '#f5ebe0' },
  { id: 'angel-wings', slot: 'prop', label: 'Đôi Cánh Thiên Thần', emoji: '🪽', styleTag: 'fem', primaryHex: '#ffffff', secondaryHex: '#dbe9f5' },
  { id: 'star-wand', slot: 'prop', label: 'Đũa Phép Ánh Sao', emoji: '🪄', styleTag: 'fem', primaryHex: '#f2c94c', secondaryHex: '#e07a9a' },
];

export interface OutfitPreset {
  id: string;
  label: string;
  outfit: Omit<CatOutfit, 'furHex'>;
}

export const OUTFIT_PRESETS: OutfitPreset[] = [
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
      face: 'bandaid',
      body: 'bomber-olive',
      neck: 'bandana',
      prop: 'acoustic-guitar',
    },
  },
];

export function encodeCatOutfitToken(
  slotIndex: 1 | 2,
  outfit: CatOutfit
): CatDecorId {
  const fur = (outfit.furHex || (slotIndex === 1 ? '#f5efe6' : '#f2c089')).replace(
    /[^#a-zA-Z0-9]/g,
    ''
  );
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

export function randomizeCatOutfit(currentFurHex?: string): CatOutfit {
  const pick = (slot: WardrobeSlotId) => {
    const options = WARDROBE_ITEMS.filter((i) => i.slot === slot);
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
