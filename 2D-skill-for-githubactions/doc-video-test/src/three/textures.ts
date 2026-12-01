import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function toTex(c: HTMLCanvasElement, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeatX > 1 || repeatY > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createBrickFacadeTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#8C4E3D';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#5C3024';
  ctx.lineWidth = 4;
  const rows = 8;
  const cols = 4;
  const rh = 512 / rows;
  const cw = 512 / cols;
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 1 ? cw / 2 : 0;
    ctx.beginPath();
    ctx.moveTo(0, r * rh);
    ctx.lineTo(512, r * rh);
    ctx.stroke();
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + offset;
      ctx.beginPath();
      ctx.moveTo(x, r * rh);
      ctx.lineTo(x, (r + 1) * rh);
      ctx.stroke();
    }
  }
  return toTex(c, 3, 2);
}

export function createDinerWallTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  // Top tile wall (#B89B74) + bottom wood wainscot (#6E4726)
  ctx.fillStyle = '#B89B74';
  ctx.fillRect(0, 0, 512, 310);
  ctx.strokeStyle = '#9D825D';
  ctx.lineWidth = 3;
  for (let x = 0; x <= 512; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 310);
    ctx.stroke();
  }
  for (let y = 0; y <= 310; y += 62) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  // Wainscot
  ctx.fillStyle = '#6E4726';
  ctx.fillRect(0, 310, 512, 202);
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 310);
  ctx.lineTo(512, 310);
  ctx.stroke();
  ctx.strokeStyle = '#4F3219';
  ctx.lineWidth = 3;
  for (let x = 24; x < 512; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 314);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  return toTex(c, 2, 1);
}

export function createCheckerFloorTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#8C7456';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#755E44';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillRect(128, 128, 128, 128);
  ctx.strokeStyle = '#4D3D2B';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, 128, 128);
  ctx.strokeRect(128, 128, 128, 128);
  return toTex(c, 7, 7);
}

export function createRoadTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#2B313B';
  ctx.fillRect(0, 0, 512, 512);
  // Subtle road grit strokes
  ctx.strokeStyle = '#363D4A';
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const x = (i * 97) % 512;
    const y = (i * 53) % 512;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 28, y);
    ctx.stroke();
  }
  // Yellow dashed centerline
  ctx.fillStyle = '#E4B844';
  ctx.fillRect(30, 240, 110, 18);
  ctx.fillRect(200, 240, 110, 18);
  ctx.fillRect(370, 240, 110, 18);
  return toTex(c, 3, 1);
}

export function createSignTexture(
  bg: string,
  border: string,
  lines: { text: string; color: string; size: number; y: number }[],
  w = 512,
  h = 256
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(w, h);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = border;
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, w - 8, h - 8);
  for (const l of lines) {
    ctx.fillStyle = l.color;
    ctx.font = `bold ${l.size}px "Barlow Condensed", "Permanent Marker", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(l.text, w / 2, l.y);
  }
  return toTex(c);
}

export function createHaloTexture(color = '#8FD23F'): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 6, 128, 128, 124);
  g.addColorStop(0, color);
  g.addColorStop(0.42, 'rgba(143, 210, 63, 0.42)');
  g.addColorStop(1, 'rgba(143, 210, 63, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return toTex(c);
}

// Draws our exact 2D Jensen StickCharacter rig onto a transparent CanvasTexture for 3D cut-out standing in the set!
export function createJensenCutoutTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 896);
  ctx.clearRect(0, 0, 512, 896);
  const cx = 256;
  const base = 850;
  const INK = '#111111';

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Legs
  ctx.strokeStyle = INK;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(cx - 32, base - 210);
  ctx.lineTo(cx - 44, base - 14);
  ctx.moveTo(cx + 32, base - 210);
  ctx.lineTo(cx + 44, base - 14);
  ctx.stroke();

  // Shoes
  ctx.fillStyle = '#1A1D24';
  ctx.lineWidth = 8;
  for (const sx of [cx - 40, cx + 52]) {
    ctx.beginPath();
    ctx.ellipse(sx, base - 10, 28, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Pointing arm toward table (right)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(cx + 68, base - 400);
  ctx.quadraticCurveTo(cx + 134, base - 416, cx + 194, base - 446);
  ctx.stroke();
  ctx.fillStyle = '#F0C8A4';
  ctx.beginPath();
  ctx.arc(cx + 196, base - 448, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Torso Layer 1 (white shirt)
  ctx.fillStyle = '#EAE6DC';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(cx - 106, base - 446);
  ctx.bezierCurveTo(cx - 126, base - 356, cx - 118, base - 228, cx - 90, base - 204);
  ctx.lineTo(cx + 90, base - 204);
  ctx.bezierCurveTo(cx + 118, base - 228, cx + 126, base - 356, cx + 106, base - 446);
  ctx.bezierCurveTo(cx + 70, base - 482, cx - 70, base - 482, cx - 106, base - 446);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Torso Layer 2 (dark crew tee)
  ctx.fillStyle = '#2B2E35';
  ctx.beginPath();
  ctx.ellipse(cx, base - 332, 86, 114, 0, 0, Math.PI * 2);
  ctx.fill();

  // Torso Layer 3 (Black leather jacket left & right panels + hem + zipper + highlights)
  ctx.fillStyle = '#1E2026';
  ctx.beginPath();
  ctx.roundRect(cx - 116, base - 462, 108, 258, [46, 8, 8, 26]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#252830';
  ctx.beginPath();
  ctx.roundRect(cx + 12, base - 462, 108, 258, [8, 46, 26, 8]);
  ctx.fill();
  ctx.stroke();

  // Hem band
  ctx.fillStyle = '#15171C';
  ctx.beginPath();
  ctx.roundRect(cx - 100, base - 226, 200, 26, 6);
  ctx.fill();
  ctx.stroke();

  // White leather streak highlights
  ctx.strokeStyle = 'rgba(255,255,255,0.34)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - 90, base - 410);
  ctx.quadraticCurveTo(cx - 102, base - 345, cx - 86, base - 285);
  ctx.stroke();

  // Left arm resting
  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(cx - 92, base - 406);
  ctx.quadraticCurveTo(cx - 106, base - 330, cx - 90, base - 266);
  ctx.stroke();

  // Head circle (large circle matching torso width)
  const hy = base - 624;
  const hr = 142;
  const grad = ctx.createRadialGradient(cx - 18, hy - 22, 10, cx, hy, hr);
  grad.addColorStop(0, '#F0C8A4');
  grad.addColorStop(0.74, '#F0C8A4');
  grad.addColorStop(1, '#D7A47B');
  ctx.fillStyle = grad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(cx, hy, hr, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Green rim light from nearby Hero Chip on right
  const greenRim = ctx.createLinearGradient(cx + 20, hy, cx + hr, hy);
  greenRim.addColorStop(0, 'rgba(143, 210, 63, 0)');
  greenRim.addColorStop(1, 'rgba(143, 210, 63, 0.50)');
  ctx.fillStyle = greenRim;
  ctx.beginPath();
  ctx.arc(cx, hy, hr - 5, 0, Math.PI * 2);
  ctx.fill();

  // Hair cap + highlight band
  ctx.fillStyle = '#2A2D34';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(cx, hy - 14, hr, Math.PI * 1.06, Math.PI * 1.94);
  ctx.quadraticCurveTo(cx, hy - 74, cx - hr * 0.98, hy - 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#737B8B';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(cx - 72, hy - 104);
  ctx.quadraticCurveTo(cx + 4, hy - 122, cx + 88, hy - 88);
  ctx.stroke();

  // Eyes (shifted slightly right for 3/4 view)
  const ex = cx + 24;
  ctx.fillStyle = INK;
  for (const ox of [-28, 34]) {
    ctx.beginPath();
    ctx.ellipse(ex + ox, hy - 8, 10, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(ex + ox + 3, hy - 13, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
  }

  // Signature Glasses
  ctx.strokeStyle = '#1E222B';
  ctx.lineWidth = 7;
  ctx.strokeRect(ex - 54, hy - 30, 52, 42);
  ctx.strokeRect(ex + 8, hy - 30, 52, 42);
  ctx.beginPath();
  ctx.moveTo(ex - 2, hy - 12);
  ctx.lineTo(ex + 8, hy - 12);
  ctx.moveTo(ex - 80, hy - 14);
  ctx.lineTo(ex - 54, hy - 14);
  ctx.stroke();

  // Brows & neutral-smile mouth
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(ex - 46, hy - 48);
  ctx.quadraticCurveTo(ex - 28, hy - 55, ex - 10, hy - 48);
  ctx.moveTo(ex + 18, hy - 48);
  ctx.quadraticCurveTo(ex + 36, hy - 55, ex + 54, hy - 48);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(ex - 20, hy + 52);
  ctx.quadraticCurveTo(ex + 4, hy + 62, ex + 28, hy + 52);
  ctx.stroke();

  return toTex(c);
}
