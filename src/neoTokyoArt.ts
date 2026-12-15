/**
 * STEP 41: pixel-textured, low-poly Tokyo art kit.
 * Purely visual. No colliders or player physics live in this module.
 * All textures are generated locally in 64x128 / 64x64 canvases, with nearest sampling.
 */
import * as pc from 'playcanvas';

export type NeoTokyoArt = {
  facades: pc.StandardMaterial[];
  signs: pc.StandardMaterial[];
  roofs: pc.StandardMaterial[];
  road: pc.StandardMaterial;
  sidewalk: pc.StandardMaterial;
  lane: pc.StandardMaterial;
  edgeGlow: pc.StandardMaterial;
  lamp: pc.StandardMaterial;
  trim: pc.StandardMaterial[];
};

export function createNeoTokyoArt(app: pc.Application): NeoTokyoArt {
  const swatches = [
    { wall: '#141d35', shade: '#1e2c43', glow: '#f069c9', windows: ['#6fc9e8', '#ffb27a', '#ba8ce5'] },
    { wall: '#1b2440', shade: '#27334b', glow: '#58e4e9', windows: ['#73dce6', '#e9b0c9', '#e6ba78'] },
    { wall: '#241c3e', shade: '#302846', glow: '#e376ff', windows: ['#72cbe0', '#ffa972', '#c996d9'] },
    { wall: '#14253c', shade: '#23384b', glow: '#ffc084', windows: ['#51bbc5', '#f5ab92', '#c27de5'] },
    { wall: '#20273b', shade: '#2b354d', glow: '#f464a9', windows: ['#5adfdc', '#ffd18e', '#a59dec'] },
    { wall: '#1e1e32', shade: '#2e2941', glow: '#4fd4d5', windows: ['#74c6dc', '#e5a69e', '#c798f3'] },
  ] as const;

  // Stable per-tile variation: the same stage data yields identical street art on every device.
  function random01(seed: number): number {
    let x = seed | 0;
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    return ((x >>> 0) % 10000) / 10000;
  }
  function canvasTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void): pc.Texture {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (ctx) { ctx.imageSmoothingEnabled = false; draw(ctx); }
    const texture = new pc.Texture(app.graphicsDevice, { width, height, mipmaps: false });
    texture.minFilter = pc.FILTER_NEAREST;
    texture.magFilter = pc.FILTER_NEAREST;
    texture.addressU = pc.ADDRESS_CLAMP_TO_EDGE;
    texture.addressV = pc.ADDRESS_CLAMP_TO_EDGE;
    texture.setSource(canvas);
    return texture;
  }
  function texturedMaterial(texture: pc.Texture, glow: number): pc.StandardMaterial {
    const mat = new pc.StandardMaterial();
    mat.diffuse = new pc.Color(0.95, 0.95, 1);
    mat.diffuseMap = texture;
    mat.emissiveMap = texture;
    mat.emissive = new pc.Color(glow, glow, glow);
    mat.gloss = 8;
    mat.update();
    return mat;
  }
  function flat(hex: string, emissive = 0): pc.StandardMaterial {
    const rgb = hex.replace('#', '');
    const color = new pc.Color(parseInt(rgb.slice(0, 2), 16) / 255,
      parseInt(rgb.slice(2, 4), 16) / 255, parseInt(rgb.slice(4, 6), 16) / 255);
    const mat = new pc.StandardMaterial();
    mat.diffuse = color;
    mat.emissive = color.clone().mulScalar(emissive);
    mat.gloss = 10;
    mat.update();
    return mat;
  }

  const facades = swatches.map((p, variant) => {
    const texture = canvasTexture(64, 128, (ctx) => {
      ctx.fillStyle = p.wall;
      ctx.fillRect(0, 0, 64, 128);
      // Dirty retro concrete / dither, deliberately low-resolution and inexpensive.
      for (let n = 0; n < 320; n++) {
        const x = Math.floor(random01(variant * 901 + n * 17 + 1) * 64);
        const y = Math.floor(random01(variant * 807 + n * 31 + 2) * 128);
        ctx.fillStyle = n % 3 === 0 ? '#33415a' : '#111a2b';
        ctx.fillRect(x, y, 1 + n % 2, 1);
      }
      ctx.fillStyle = p.shade;
      ctx.fillRect(2, 0, 3, 128);
      ctx.fillRect(60, 0, 3, 128);
      for (let floor = 0; floor < 11; floor++) {
        const y = 8 + floor * 10;
        ctx.fillStyle = '#0b1425';
        ctx.fillRect(0, y + 7, 64, 2);
        for (let col = 0; col < 5; col++) {
          const x = 8 + col * 10;
          ctx.fillStyle = '#0c1525';
          ctx.fillRect(x - 1, y - 1, 8, 7);
          const lit = random01(variant * 113 + floor * 47 + col * 53) > 0.35;
          ctx.fillStyle = lit ? p.windows[(floor + col + variant) % p.windows.length] : '#243249';
          ctx.fillRect(x, y, 6, 5);
          if (lit) {
            ctx.fillStyle = '#b3e5eb';
            ctx.fillRect(x, y, 1, 4);
          }
          ctx.fillStyle = '#1a2538';
          ctx.fillRect(x + 3, y, 1, 5);
        }
      }
      // Distinctive vertical colored accent like a stacked neon sign.
      ctx.fillStyle = p.glow;
      ctx.fillRect(57, 21, 2, variant % 2 ? 65 : 39);
      ctx.fillStyle = '#49546e';
      ctx.fillRect(58, 0, 2, 18);
      ctx.fillRect(58, 104, 2, 24);
    });
    return texturedMaterial(texture, 0.21);
  });

  // Build sign textures as baked pixel art, not HTML overlays: perspective follows the buildings.
  const shopNames = ['ラーメン', 'カラオケ', '居酒屋', '喫茶', 'ゲーム', '電気街', '寿司', 'バー'];
  const signColors = ['#ef70ca', '#57ddeb', '#eec16c', '#b58dff', '#67edb0', '#fa8aab'];
  const signs = shopNames.map((word, i) => {
    const tex = canvasTexture(64, 128, (ctx) => {
      ctx.fillStyle = '#11122b'; ctx.fillRect(0, 0, 64, 128);
      ctx.fillStyle = signColors[i % signColors.length];
      ctx.fillRect(3, 3, 58, 122);
      ctx.fillStyle = '#251735'; ctx.fillRect(7, 7, 50, 114);
      ctx.fillStyle = '#342143'; ctx.fillRect(11, 11, 42, 106);
      ctx.fillStyle = signColors[i % signColors.length];
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = 'bold 18px sans-serif';
      Array.from(word).forEach((char, j) => {
        const y = 20 + j * Math.min(22, 85 / word.length);
        ctx.fillText(char, 32, y, 38);
      });
      ctx.fillRect(18, 106, 28, 2);
      ctx.fillRect(23, 112, 18, 2);
    });
    return texturedMaterial(tex, 0.75);
  });
  const roofs = [flat('#182338'), flat('#22283c'), flat('#2b2440')];
  const trim = [flat('#fc73c0', 0.75), flat('#5cd9e4', 0.75), flat('#e3a464', 0.55)];
  return {
    facades, signs, roofs,
    road: flat('#1e2437'),
    sidewalk: flat('#394058'),
    lane: flat('#c69a71', 0.16),
    edgeGlow: flat('#4f9eac', 0.36),
    lamp: flat('#f2a879', 1.1),
    trim,
  };
}
