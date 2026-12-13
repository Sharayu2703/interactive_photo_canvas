const assetNameMap = {
  'Group 81.png': 'Wow!',
  'Group 82.png': 'Done!',
  'Group 83.png': 'Wow burst',
  'Group 84.png': 'Work busy',
  'Group 85.png': 'Gesture burst',
  'Group 86.png': 'Thanks',
  'Group 87.png': 'Legacy',
  'Group 88.png': 'Lead',
  'Group 89.png': 'High alert',
  'Group 90.png': 'Good idea',
  'Group 91.png': 'LOL!',
  'Group 92.png': 'Awesome'
};

const panelAssets = new Set(['Rectangle 1.png', 'Rectangle 2.png']);

export function buildStickerLibrary(assetModules) {
  return Object.entries(assetModules)
    .filter(([path]) => !panelAssets.has(path.split('/').pop().split('?')[0]))
    .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
    .map(([path, src]) => {
      const filename = path.split('/').pop().split('?')[0];
      const baseName = filename.replace(/\.[^.]+$/, '');
      return {
        id: baseName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        name: assetNameMap[filename] || baseName.replace(/[-_]+/g, ' '),
        src
      };
    });
}
