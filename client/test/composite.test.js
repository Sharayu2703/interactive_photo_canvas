import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { composePhoto } from '../src/composite.js';

test('all Group 81-92 sticker PNGs exist as transparent source assets and are imported', () => {
  const sourceDir = join(process.cwd(), 'src', 'assets', 'stickers');
  const manifest = readFileSync(join(process.cwd(), 'src', 'stickers.js'), 'utf8');

  for (let number = 81; number <= 92; number += 1) {
    const filename = `Group ${number}.png`;
    const path = join(sourceDir, filename);
    assert.ok(existsSync(path), `${filename} is missing`);
    assert.match(manifest, new RegExp(`from './assets/stickers/Group ${number}\\.png'`), `${filename} is not imported`);
    const png = readFileSync(path);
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
