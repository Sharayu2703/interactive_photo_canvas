import { buildStickerLibrary } from './stickerLibrary';

const stickerModules = import.meta.glob([
  './assets/stickers/*.{png,jpg,jpeg,webp,avif}',
  '!./assets/stickers/Rectangle 1.png',
  '!./assets/stickers/Rectangle 2.png'
], {
  eager: true,
  import: 'default',
  query: '?url'
});

export const stickers = buildStickerLibrary(stickerModules);
