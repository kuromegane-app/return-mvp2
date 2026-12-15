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

  const palettes = [
    { base: '#111a33', shade: '#1d2c45', neon: '#e668bc', windows: ['#66d1e9', '#df95d8', '#e1aa86'] },
    { base: '#15253d', shade: '#24344a', neon: '#52d5e8', windows: ['#63bfdc', '#f18db8', '#f5c391'] },
    { base: '#1c1933', shade: '#332842', neon: '#d88aff', windows: ['#9fd1ee', '#eaa78f', '#ca95ed'] },
    { base: '#101d2c', shade: '#28364b', neon: '#f392a9', windows: ['#5fd8e2', '#eed0ad', '#ef83c0'] },
    { base: '#151e37', shade: '#283450', neon: '#59d7be', windows: ['#8ae8dc', '#eca1ad', '#a7c7ed'] },
    { base: '#161929', shade: '#303149', neon: '#eeac86', windows: ['#6bc5e0', '#d986cf', '#ffca9d'] },
  ];
  const facades = palettes.map((p, variant) => {
    const map = texture(32, 64, (c) => {
      c.fillStyle = p.base; c.fillRect(0, 0, 32, 64);
      // Big 1-3 px dither clusters survive a small mobile screen.
      for (let n = 0; n < 145; n++) {
        const x = Math.floor(hash(variant * 7301 + n * 101) * 32);
        const y = Math.floor(hash(variant * 1109 + n * 131 + 1) * 64);
        c.fillStyle = n % 3 ? '#0e1528' : p.shade;
        c.fillRect(x, y, 1 + n % 3, 1 + (n % 5 === 0 ? 1 : 0));
      }
      c.fillStyle = p.shade; c.fillRect(0, 0, 2, 64); c.fillRect(30, 0, 2, 64);
      for (let floor = 0; floor < 9; floor++) {
        const y = 5 + floor * 6;
        c.fillStyle = '#0b1325'; c.fillRect(0, y + 4, 32, 1);
        for (let col = 0; col < 5; col++) {
          const x = 3 + col * 6;
          const lit = hash(variant * 991 + floor * 53 + col * 41) > 0.4;
          c.fillStyle = lit ? p.windows[(col + floor) % p.windows.length] : '#23304a';
          c.fillRect(x, y, 4, 3);
          if (lit) { c.fillStyle = '#b7e2eb'; c.fillRect(x, y, 1, 2); }
          c.fillStyle = '#172135'; c.fillRect(x + 2, y, 1, 3);
        }
      }
      c.fillStyle = p.neon;
      c.fillRect(28, variant % 2 === 0 ? 10 : 25, 1, 21);
      // Damp pixel stains read as rain streaks rather than high-poly normals.
      c.fillStyle = '#31415e';
      c.fillRect(7, 13, 1, 3); c.fillRect(23, 37, 1, 4);
      c.fillStyle = '#0a1324'; c.fillRect(0, 59, 32, 5);
    });
    return painted(map, 0.20);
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
