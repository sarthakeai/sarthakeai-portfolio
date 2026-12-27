// Reuse Playwright's bundled PNG decoder; no application dependency is added.
import { PNG } from 'playwright-core/lib/utilsBundle';

/**
 * Compare unmasked captured frames, ignoring only expected clock/pulse pixels.
 * @param {Buffer} baseline
 * @param {Buffer} current
 * @param {number} cssWidth
 * @param {{x:number,y:number,width:number,height:number}[]} changingRects
 * @param {number} [cssHeight]
 */
export function changedNavbarPixels(baseline, current, cssWidth, changingRects, cssHeight) {
  const a = PNG.sync.read(baseline);
  const b = PNG.sync.read(current);
  if (a.width !== b.width || a.height !== b.height) throw new Error('Navbar resized between frames');
  const scale = a.width / cssWidth;
  const ignored = changingRects.map(r => ({
    left: Math.floor(r.x * scale), top: Math.floor(r.y * scale),
    right: Math.ceil((r.x + r.width) * scale), bottom: Math.ceil((r.y + r.height) * scale),
  }));
  let changed = 0;
  const height = cssHeight === undefined ? a.height : Math.min(a.height, Math.ceil(cssHeight * scale));
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < a.width; x++) {
      if (ignored.some(r => x >= r.left && x < r.right && y >= r.top && y < r.bottom)) continue;
      const i = (y * a.width + x) * 4;
      if (Math.abs(a.data[i] - b.data[i]) > 2 || Math.abs(a.data[i+1] - b.data[i+1]) > 2
        || Math.abs(a.data[i+2] - b.data[i+2]) > 2 || Math.abs(a.data[i+3] - b.data[i+3]) > 2) changed++;
    }
  }
  return changed;
}
