import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { composePhoto } from '../src/composite.js';
import { buildStickerLibrary } from '../src/stickerLibrary.js';

test('Vercel forwards same-origin project API requests to the deployed backend', () => {
  const config = JSON.parse(readFileSync(join(process.cwd(), 'vercel.json'), 'utf8'));
  assert.deepEqual(config.rewrites, [{
    source: '/api/:path*',
    destination: 'https://interactive-photo-canvas-xkud.vercel.app/api/:path*'
  }]);
});

test('local sticker images are discovered automatically and retain their PNG alpha channels', () => {
  const sourceDir = join(process.cwd(), 'src', 'assets', 'stickers');
  const manifest = readFileSync(join(process.cwd(), 'src', 'stickers.js'), 'utf8');
  const app = readFileSync(join(process.cwd(), 'src', 'App.jsx'), 'utf8');
  const files = readdirSync(sourceDir).filter(name => /\.(png|jpe?g|webp|avif)$/i.test(name));
  const stickerFiles = files.filter(name => !/^Rectangle [12]\.png$/i.test(name));

  assert.match(manifest, /import\.meta\.glob\(\[/);
  assert.match(manifest, /!\.\/assets\/stickers\/Rectangle 1\.png/);
  assert.match(manifest, /!\.\/assets\/stickers\/Rectangle 2\.png/);
  assert.doesNotMatch(app, /stickerFileRef|Import your own sticker/);
  assert.equal(stickerFiles.length, 12);
  const discovered = buildStickerLibrary(Object.fromEntries(files.map(name => [`./assets/stickers/${name}`, `/assets/stickers/${name}`])));
  assert.deepEqual(discovered.map(sticker => sticker.name).sort(), ['Awesome', 'Done!', 'Gesture burst', 'Good idea', 'High alert', 'Lead', 'Legacy', 'LOL!', 'Thanks', 'Wow burst', 'Wow!', 'Work busy'].sort());
  assert.ok(discovered.every(sticker => sticker.src.includes('/assets/stickers/')));
  for (const filename of stickerFiles) {
    if (!filename.toLowerCase().endsWith('.png')) continue;
    const png = readFileSync(join(sourceDir, filename));
    assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], `${filename} is not PNG`);
    assert.equal(png[25], 6, `${filename} does not contain an RGBA channel`);
  }
});

test('photo export composites every selected sticker at photo resolution without distorting aspect ratio', async () => {
  const operations = [];
  const context = {
    drawImage: (...args) => operations.push(['drawImage', ...args]),
    save: () => operations.push(['save']),
    restore: () => operations.push(['restore']),
    translate: (...args) => operations.push(['translate', ...args]),
    rotate: (...args) => operations.push(['rotate', ...args]),
    scale: (...args) => operations.push(['scale', ...args])
  };
  const output = {
    width: 0,
    height: 0,
    getContext: () => context,
    toDataURL: type => `data:${type};base64,exported`
  };
  const drawingCanvas = { id: 'drawing-layer' };
  const images = {
    photo: { id: 'original-photo', naturalWidth: 2000, naturalHeight: 1000 },
    wow: { id: 'wow-sticker', naturalWidth: 120, naturalHeight: 120 },
    tall: { id: 'tall-sticker', naturalWidth: 120, naturalHeight: 119 }
  };

  const result = await composePhoto({
    photo: 'photo',
    drawingCanvas,
    stickers: [
      { src: 'wow', x: 50, y: 25, scale: 1, rotation: 0 },
      { src: 'tall', x: 25, y: 80, scale: 1.5, rotation: 90 }
    ],
    createCanvas: () => output,
    loadImage: async src => {
      if (!images[src]) throw new Error(`Could not load image: ${src}`);
      return images[src];
    }
  });

  assert.equal(output.width, 2000);
  assert.equal(output.height, 1000);
  assert.equal(result, 'data:image/png;base64,exported');
  assert.deepEqual(operations.filter(op => op[0] === 'drawImage').map(op => op[1].id), [
    'original-photo', 'drawing-layer', 'wow-sticker', 'tall-sticker'
  ]);
  assert.ok(operations.some(op => op[0] === 'drawImage' && op[1].id === 'wow-sticker' && op[2] === -180 && op[3] === -180 && op[4] === 360 && op[5] === 360));
  assert.ok(operations.some(op => op[0] === 'drawImage' && op[1].id === 'tall-sticker' && op[2] === -180 && op[3] === -178.5 && op[4] === 360 && op[5] === 357));
});

test('export reports the exact source when a selected sticker cannot be loaded', async () => {
  await assert.rejects(
    composePhoto({
      photo: 'photo', drawingCanvas: null, stickers: [{ src: 'missing-sticker.png', x: 50, y: 50, scale: 1, rotation: 0 }],
      createCanvas: () => ({ width: 0, height: 0, getContext: () => ({ drawImage() {}, save() {}, restore() {}, translate() {}, rotate() {}, scale() {} }) }),
      loadImage: async src => {
        if (src === 'photo') return { naturalWidth: 10, naturalHeight: 10 };
        throw new Error(`Could not load image: ${src}`);
      }
    }),
    /Could not load image: missing-sticker\.png/
  );
});
