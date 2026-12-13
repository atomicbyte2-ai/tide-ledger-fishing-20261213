// Fish drawn to look like their species: silhouette, colour, pattern and size
// all come from the catalog, so a Violet Lanternfish never reads as a minnow.
// Facing left (toward the pier) unless flip is set; silhouette for the ledger.

export function drawFish(ctx, species, x, y, size, options = {}) {
  const flip = options.flip ? -1 : 1;
  const silhouette = options.silhouette || false;
  const thrash = options.thrash || 0;
  const len = size * species.len;
  const tall = size * species.tall;
  const body = silhouette ? '#1d2b3a' : species.body;
  const belly = silhouette ? '#1d2b3a' : species.belly;
  const fin = silhouette ? '#16222e' : species.fin;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.rotate(Math.sin(thrash) * 0.08);

  // Tail fin, forked, wagging with the thrash.
  const wag = Math.sin(thrash * 1.7) * tall * 0.22;
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.34, 0);
  ctx.lineTo(len * 0.62, -tall * 0.72 + wag);
  ctx.lineTo(len * 0.56, 0);
  ctx.lineTo(len * 0.62, tall * 0.72 + wag);
  ctx.closePath();
  ctx.fill();

  // Dorsal fin; kitefish and crownfish wear theirs like a sail / crown.
  ctx.beginPath();
  if (species.pattern === 'kite') {
    ctx.moveTo(-len * 0.1, -tall * 0.4);
    ctx.quadraticCurveTo(len * 0.05, -tall * 1.5, len * 0.3, -tall * 0.35);
  } else if (species.pattern === 'crown') {
    for (let i = 0; i < 5; i += 1) {
      const px = -len * 0.18 + i * len * 0.11;
      ctx.moveTo(px, -tall * 0.42);
      ctx.lineTo(px + len * 0.05, -tall * (0.95 - Math.abs(i - 2) * 0.14));
      ctx.lineTo(px + len * 0.1, -tall * 0.42);
    }
  } else {
    ctx.moveTo(-len * 0.05, -tall * 0.48);
    ctx.quadraticCurveTo(len * 0.16, -tall * 0.95, len * 0.34, -tall * 0.4);
  }
  ctx.closePath();
  ctx.fill();

  // Body: pointed snout left, deep middle, narrow tail joint.
  const grad = ctx.createLinearGradient(0, -tall / 2, 0, tall / 2);
  grad.addColorStop(0, body);
  grad.addColorStop(0.72, body);
  grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-len * 0.5, 0);
  ctx.quadraticCurveTo(-len * 0.28, -tall * 0.58, len * 0.08, -tall * 0.5);
  ctx.quadraticCurveTo(len * 0.34, -tall * 0.34, len * 0.42, 0);
  ctx.quadraticCurveTo(len * 0.34, tall * 0.34, len * 0.08, tall * 0.5);
  ctx.quadraticCurveTo(-len * 0.28, tall * 0.58, -len * 0.5, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,20,30,0.45)';
  ctx.lineWidth = Math.max(1.5, size * 0.014);
  ctx.stroke();

  if (!silhouette) drawPattern(ctx, species, len, tall);

  // Pectoral fin.
  ctx.fillStyle = fin;
  ctx.globalAlpha = species.pattern === 'glass' && !silhouette ? 0.55 : 0.92;
  ctx.beginPath();
  ctx.moveTo(-len * 0.16, tall * 0.16);
  ctx.quadraticCurveTo(len * 0.02, tall * 0.52, len * 0.14, tall * 0.2);
  ctx.quadraticCurveTo(0, tall * 0.3, -len * 0.16, tall * 0.16);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Eye and mouth; jaw species get a toothed underbite.
  if (!silhouette) {
    ctx.fillStyle = '#101820';
    ctx.beginPath();
    ctx.arc(-len * 0.36, -tall * 0.14, Math.max(2.2, size * 0.035), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-len * 0.375, -tall * 0.18, Math.max(0.9, size * 0.013), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = silhouette ? '#16222e' : 'rgba(10,20,30,0.7)';
  ctx.lineWidth = Math.max(1.6, size * 0.016);
  ctx.beginPath();
  if (species.pattern === 'jaw') {
    ctx.moveTo(-len * 0.5, tall * 0.1);
    ctx.quadraticCurveTo(-len * 0.34, tall * 0.3, -len * 0.18, tall * 0.24);
    ctx.moveTo(-len * 0.46, tall * 0.14);
    ctx.lineTo(-len * 0.43, tall * 0.02);
    ctx.moveTo(-len * 0.38, tall * 0.2);
    ctx.lineTo(-len * 0.35, tall * 0.08);
  } else {
    ctx.moveTo(-len * 0.5, tall * 0.04);
    ctx.quadraticCurveTo(-len * 0.42, tall * 0.16, -len * 0.32, tall * 0.14);
  }
  ctx.stroke();
  ctx.restore();
}

function drawPattern(ctx, species, len, tall) {
  ctx.save();
  if (species.pattern === 'stripe') {
    ctx.fillStyle = species.fin;
    for (let i = 0; i < 3; i += 1) {
      ctx.fillRect(-len * 0.12 + i * len * 0.16, -tall * 0.44, len * 0.055, tall * 0.88);
    }
  } else if (species.pattern === 'spots' || species.pattern === 'plate') {
    ctx.fillStyle = species.pattern === 'plate' ? 'rgba(60,32,20,0.55)' : 'rgba(16,34,24,0.5)';
    const spots = [[-0.2, -0.18], [0.02, 0.12], [0.18, -0.22], [0.28, 0.16], [-0.02, -0.3]];
    for (const [sx, sy] of spots) {
      ctx.beginPath();
      ctx.ellipse(sx * len, sy * tall, len * 0.07, tall * 0.16, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    if (species.pattern === 'plate') {
      ctx.strokeStyle = 'rgba(60,32,20,0.7)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.moveTo(-len * 0.18 + i * len * 0.2, -tall * 0.46);
        ctx.lineTo(-len * 0.1 + i * len * 0.2, tall * 0.46);
        ctx.stroke();
      }
    }
  } else if (species.pattern === 'lantern') {
    // A glowing lure on a stalk, plus a row of light dots along the flank.
    ctx.strokeStyle = species.fin;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-len * 0.34, -tall * 0.42);
    ctx.quadraticCurveTo(-len * 0.52, -tall * 0.85, -len * 0.58, -tall * 0.55);
    ctx.stroke();
    const glow = ctx.createRadialGradient(-len * 0.58, -tall * 0.5, 1, -len * 0.58, -tall * 0.5, tall * 0.42);
    glow.addColorStop(0, 'rgba(255,240,170,0.95)');
    glow.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(-len * 0.58, -tall * 0.5, tall * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.arc(-len * 0.24 + i * len * 0.14, tall * 0.22, Math.max(2, tall * 0.05), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'bell') {
    ctx.strokeStyle = 'rgba(120,84,16,0.75)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(-len * 0.05 + i * len * 0.05, 0, tall * (0.3 + i * 0.13), -1.1, 1.1);
      ctx.stroke();
    }
  } else if (species.pattern === 'ribbon') {
    ctx.strokeStyle = 'rgba(90,120,140,0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-len * 0.44, 0);
    ctx.quadraticCurveTo(0, tall * 0.3, len * 0.4, 0);
    ctx.stroke();
  } else if (species.pattern === 'glass') {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(-len * 0.05, -tall * 0.12, len * 0.3, tall * 0.2, -0.25, 0, Math.PI * 2);
    ctx.fill();
  } else if (species.pattern === 'crown') {
    ctx.fillStyle = '#d9a441';
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.arc(-len * 0.2 + i * len * 0.15, tall * 0.05, Math.max(2.4, tall * 0.07), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
