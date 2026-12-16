/**
 * STEP 41B: rainy retro Tokyo, PS1-era chunky pixel art.
 * All assets are deterministic, generated locally and visual-only.
 * Collision is owned by the stage / main.ts.
 */
import * as pc from 'playcanvas';

export type NeoTokyoArt = {
  facades: pc.StandardMaterial[];
  signs: pc.StandardMaterial[];
  roofs: pc.StandardMaterial[];
  road: pc.StandardMaterial;
  puddles: pc.StandardMaterial[];
  sidewalk: pc.StandardMaterial;
  lane: pc.StandardMaterial;
  edgeGlow: pc.StandardMaterial;
  lamp: pc.StandardMaterial;
  trim: pc.StandardMaterial[];
};

export function createNeoTokyoArt(app: pc.Application): NeoTokyoArt {
  function hash(n: number): number {
    let x = n | 0;
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    return (x >>> 0) / 4294967295;
  }

  function texture(w: number, h: number, paint: (c: CanvasRenderingContext2D) => void): pc.Texture {
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const c = canvas.getContext('2d');
    if (c) { c.imageSmoothingEnabled = false; paint(c); }
    const t = new pc.Texture(app.graphicsDevice, { width: w, height: h, mipmaps: false });
    t.minFilter = pc.FILTER_NEAREST;
    t.magFilter = pc.FILTER_NEAREST;
    t.addressU = pc.ADDRESS_CLAMP_TO_EDGE;
    t.addressV = pc.ADDRESS_CLAMP_TO_EDGE;
    t.setSource(canvas);
    return t;
  }
  function painted(t: pc.Texture, glow = 0): pc.StandardMaterial {
    const m = new pc.StandardMaterial();
    m.diffuse = new pc.Color(1, 1, 1);
    m.diffuseMap = t;
    if (glow) { m.emissive = new pc.Color(glow, glow, glow); m.emissiveMap = t; }
    m.gloss = 8;
    m.update();
    return m;
  }
  function solid(hex: string, glow = 0): pc.StandardMaterial {
    const color = new pc.Color(
      parseInt(hex.slice(1, 3), 16) / 255,
      parseInt(hex.slice(3, 5), 16) / 255,
      parseInt(hex.slice(5, 7), 16) / 255,
    );
    const m = new pc.StandardMaterial();
    m.diffuse = color;
    m.emissive = color.clone().mulScalar(glow);
    m.gloss = 8;
    m.update();
    return m;
  }

  // Per-building architecture: window geometry stays uniform across a building,
  // while the *light inside each room* varies. No orange/yellow window palettes.
  const palettes = [
    { base: '#162036', shade: '#253249', neon: '#db67ba', windows: ['#4ca6d8','#6ccddb','#b8559e','#a6c4ed','#6d78c9'] },
    { base: '#131e33', shade: '#25354b', neon: '#4bd4df', windows: ['#51b5e3','#72d4df','#b65eaa','#536fb1','#d3e4fa'] },
    { base: '#1e2036', shade: '#34334e', neon: '#b687e9', windows: ['#5dbbd6','#8bc8ea','#c25693','#9d7bd6','#4c9cbd'] },
    { base: '#111e30', shade: '#26394a', neon: '#ea699b', windows: ['#60d0e0','#4e99d4','#c75d84','#8cb5d3','#6469b0'] },
    { base: '#192037', shade: '#303753', neon: '#49d5c6', windows: ['#55b4d5','#6fb2ec','#a254a0','#c2d5ef','#438cbd'] },
    { base: '#1a1d31', shade: '#302b44', neon: '#db76c2', windows: ['#65c3e4','#ac84d6','#c45586','#89b9d4','#65b4c0'] },
  ];
  const facadeWidth = 48, facadeHeight = 96;
  const facades = palettes.map((p, variant) => {
    // Every window in this facade obeys the SAME size, shape and floor grid.
    // The array is per-building style, not randomized per room.
    const geometry = [
      { w: 5, h: 5 }, // mid-rise apartment: square windows
      { w: 6, h: 3 }, // office block: horizontal windows
      { w: 4, h: 6 }, // narrow vertical windows
      { w: 6, h: 5 }, // wide residential building
      { w: 5, h: 4 },
      { w: 4, h: 5 },
    ][variant];
    function draw(c: CanvasRenderingContext2D, glowOnly: boolean): void {
      // Split diffuse and emission: dark concrete cannot drown out the lit windows.
      c.fillStyle = glowOnly ? '#000000' : p.base;
      c.fillRect(0, 0, facadeWidth, facadeHeight);
      if (!glowOnly) {
        for (let n = 0; n < 240; n++) {
          const x = Math.floor(hash(variant * 7301 + n * 101) * facadeWidth);
          const y = Math.floor(hash(variant * 1109 + n * 131 + 1) * facadeHeight);
          c.fillStyle = n % 3 ? '#11182b' : p.shade;
          c.fillRect(x, y, 1 + n % 3, 1 + (n % 5 === 0 ? 1 : 0));
        }
        c.fillStyle = p.shade;
        c.fillRect(0, 0, 2, facadeHeight);
        c.fillRect(facadeWidth - 2, 0, 2, facadeHeight);
      }
      for (let floor = 0; floor < 10; floor++) {
        const y = 6 + floor * 9;
        if (!glowOnly) {
          c.fillStyle = '#0e182a';
          c.fillRect(0, y + 6, facadeWidth, 2);
        }
        for (let col = 0; col < 5; col++) {
          const x = 5 + col * 9;
          const state = hash(variant * 7907 + floor * 331 + col * 79 + 11);
          const light = hash(variant * 1187 + floor * 97 + col * 631);
          const lit = state > 0.26;
          // Offset window shades suggest rooms, not tiny drawings of TVs or aquariums.
          const paletteIndex = Math.floor(light * p.windows.length) % p.windows.length;
          const glass = p.windows[paletteIndex];
          if (!glowOnly) {
            c.fillStyle = '#070f1e';
            c.fillRect(x - 1, y - 1, geometry.w + 2, geometry.h + 2);
            c.fillStyle = lit ? glass : '#1b2a3f';
            c.fillRect(x, y, geometry.w, geometry.h);
          } else if (lit) {
            c.fillStyle = state > 0.40 ? glass : '#192e46';
            c.fillRect(x, y, geometry.w, geometry.h);
          } else {
            continue;
          }

          // Nonuniform light inside *uniform* window frames: shaded curtains,
          // partial cool highlights and muted secondary reflected colors.
          const dim = state < 0.40;
          const tint = p.windows[(paletteIndex + 2 + floor % 2) % p.windows.length];
          if (!glowOnly) {
            c.fillStyle = '#142238';
            c.fillRect(x, y, 1, geometry.h);
            c.fillStyle = '#101b31';
            c.fillRect(x, y + geometry.h - 1, geometry.w, 1);
          }
          if (!dim && light > 0.25) {
            c.fillStyle = tint;
            const stripeWidth = Math.max(1, Math.floor(geometry.w * (light > 0.68 ? 0.55 : 0.33)));
            c.fillRect(x + geometry.w - stripeWidth, y + 1, stripeWidth, Math.max(1, geometry.h - 2));
          }
          if (!dim && light > 0.55) {
            c.fillStyle = '#abcfe1';
            c.fillRect(x + 1, y + 1, 1, Math.max(1, geometry.h - 2));
          }
          if (!glowOnly) {
            c.fillStyle = '#111b30';
            if (geometry.w > 4) c.fillRect(x + Math.floor(geometry.w / 2), y, 1, geometry.h);
          }
        }
      }
      // Sparse vertical neon lines on the building, distinct from the windows.
      c.fillStyle = glowOnly ? p.neon : p.shade;
      c.fillRect(45, variant % 2 === 0 ? 16 : 43, 1, 30);
      if (!glowOnly) {
        c.fillStyle = '#0c1324';
        c.fillRect(0, 91, facadeWidth, 5);
      }
    }
    const diffuse = texture(facadeWidth, facadeHeight, (c) => draw(c, false));
    const emissive = texture(facadeWidth, facadeHeight, (c) => draw(c, true));
    const mat = painted(diffuse);
    // The first iteration used emissive=0.2 for the whole facade and the windows
    // looked black on mobile. Isolate window lights and give them a clear signal.
    mat.emissiveMap = emissive;
    mat.emissive = new pc.Color(1.55, 1.55, 1.55);
    mat.update();
    return mat;
  });

  const names = ['ラーメン', 'カラオケ', '居酒屋', '喫茶', 'ゲーム', '電気街', '寿司', 'バー'];
  const neon = ['#f47ecf', '#63dfe7', '#ffb676', '#c7a4ff', '#8be9d4', '#f18ca1'];
  const signs = names.map((word, index) => {
    const map = texture(40, 96, (c) => {
      c.fillStyle = '#0b1229'; c.fillRect(0, 0, 40, 96);
      c.fillStyle = neon[index % neon.length]; c.fillRect(1, 1, 38, 94);
      c.fillStyle = '#201633'; c.fillRect(4, 4, 32, 88);
      c.fillStyle = '#3b2a4a'; c.fillRect(7, 7, 26, 82);
      c.fillStyle = neon[index % neon.length];
      c.textAlign = 'center'; c.textBaseline = 'middle';
      const chars = Array.from(word);
      c.font = 'bold 12px sans-serif';
      chars.forEach((ch, j) => c.fillText(ch, 20, 16 + j * Math.min(16, 65 / chars.length), 27));
      c.fillStyle = '#6ee9e0'; c.fillRect(8, 86, 24, 2);
    });
    return painted(map, 0.68);
  });

  // Baked rain reflections: reflection patches are intentionally blocky, not real-time SSR.
  // This avoids a massive cost on older phones and reads correctly in perspective.
  const road = painted(texture(48, 48, (c) => {
    c.fillStyle = '#10192b'; c.fillRect(0, 0, 48, 48);
    for (let n = 0; n < 180; n++) {
      const x = Math.floor(hash(n * 59 + 22) * 48);
      const y = Math.floor(hash(n * 67 + 99) * 48);
      c.fillStyle = n % 3 === 0 ? '#27304b' : '#171f32';
      c.fillRect(x, y, 1 + n % 4, 1);
    }
    for (let n = 0; n < 21; n++) {
      const x = Math.floor(hash(n * 57 + 5) * 47);
      const y = Math.floor(hash(n * 37 + 27) * 48);
      c.fillStyle = n % 3 === 0 ? '#3e6176' : '#302d5a';
      c.fillRect(x, y, 1 + n % 4, 1);
    }
  }), 0.07);
  const puddles = [0, 1, 2, 3].map((variant) => painted(texture(32, 32, (c) => {
    c.fillStyle = '#131d34'; c.fillRect(0, 0, 32, 32);
    for (let n = 0; n < 38; n++) {
      const x = Math.floor(hash(variant * 97 + n * 71) * 30);
      const y = Math.floor(hash(variant * 191 + n * 51 + 7) * 32);
      c.fillStyle = n % 4 === 0 ? '#b14a8c' : n % 4 === 1 ? '#39759a'
        : n % 4 === 2 ? '#3aa0aa' : '#493973';
      c.fillRect(x, y, 1 + (n % 3), 1 + (n % 6 === 0 ? 3 : 0));
    }
    for (let n = 0; n < 6; n++) {
      const y = 5 + n * 4;
      c.fillStyle = n % 2 === 0 ? '#ab4d8f' : '#3d91a2';
      c.fillRect(5 + (n * 7 + variant * 3) % 18, y, 3 + (n % 3) * 3, 1);
    }
  }), 0.25));

  return {
    facades, signs, road, puddles,
    roofs: [solid('#182338'), solid('#22283c'), solid('#24203d')],
    sidewalk: solid('#273247'),
    lane: solid('#9f8064', 0.17),
    edgeGlow: solid('#3e9ca4', 0.3),
    lamp: solid('#e8a676', 1.2),
    trim: [solid('#ed71bb', 0.74), solid('#51bfcf', 0.74), solid('#e6a46b', 0.55)],
  };
}
