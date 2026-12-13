export async function composePhoto({ photo, drawingCanvas, stickers, createCanvas, loadImage }) {
  const image = await loadImage(photo);
  const output = createCanvas();
  output.width = image.naturalWidth;
  output.height = image.naturalHeight;

  const context = output.getContext('2d');
  context.drawImage(image, 0, 0);
  if (drawingCanvas) context.drawImage(drawingCanvas, 0, 0, output.width, output.height);

  for (const sticker of stickers) {
    const centerX = (sticker.x / 100) * output.width;
    const centerY = (sticker.y / 100) * output.height;
    context.save();
    context.translate(centerX, centerY);
    context.rotate((sticker.rotation * Math.PI) / 180);
    context.scale(sticker.scale, sticker.scale);

    if (sticker.src) {
      const image = await loadImage(sticker.src);
      const width = output.width * 0.18;
      const height = width * (image.naturalHeight / image.naturalWidth);
      context.drawImage(image, -width / 2, -height / 2, width, height);
    } else {
      const fontSize = Math.max(13, Math.round(output.width * 0.027));
      context.font = `800 ${fontSize}px Inter,Arial,sans-serif`;
      const padding = fontSize * 0.7;
      const width = context.measureText(sticker.label).width + padding * 2;
      const height = fontSize * 2;
      context.fillStyle = sticker.color;
      context.beginPath();
      context.roundRect(-width / 2, -height / 2, width, height, height / 2);
      context.fill();
      context.fillStyle = sticker.ink;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(sticker.label, 0, 0);
    }
    context.restore();
  }

  return output.toDataURL('image/png');
}
