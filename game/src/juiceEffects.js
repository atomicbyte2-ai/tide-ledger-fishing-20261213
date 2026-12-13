// Feel, shown statically and in motion: splash rings where the line enters
// the water, spray when a fish thrashes, floating impact text for a landed
// catch or a snapped line. Effects are plain data the renderer paints.

export function spawnSplash(state, x, y, strength) {
  for (let i = 0; i < 3; i += 1) {
    state.effects.push({ kind: 'ring', x, y, r: 6 + i * 10, vr: 46 + i * 22, life: 0.9, age: 0 });
  }
  const drops = Math.round(10 * strength);
  for (let i = 0; i < drops; i += 1) {
    const angle = -Math.PI / 2 + (i / Math.max(1, drops - 1) - 0.5) * 1.5;
    const speed = 90 + (i % 5) * 34;
    state.effects.push({
      kind: 'drop', x, y,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      life: 0.65, age: 0,
    });
  }
}

export function spawnFloatText(state, x, y, text, colour) {
  state.effects.push({ kind: 'text', x, y, text, colour, life: 1.8, age: 0 });
}

export function updateEffects(state, dt) {
  for (const effect of state.effects) {
    effect.age += dt;
    if (effect.kind === 'ring') effect.r += effect.vr * dt;
    if (effect.kind === 'drop') {
      effect.x += effect.vx * dt;
      effect.y += effect.vy * dt;
      effect.vy += 420 * dt;
    }
    if (effect.kind === 'text') effect.y -= 26 * dt;
  }
  state.effects = state.effects.filter((effect) => effect.age < effect.life);
}

export function drawEffects(ctx, state) {
  for (const effect of state.effects) {
    const fade = 1 - effect.age / effect.life;
    if (effect.kind === 'ring') {
      ctx.strokeStyle = `rgba(230,248,255,${0.75 * fade})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(effect.x, effect.y, effect.r, effect.r * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (effect.kind === 'drop') {
      ctx.fillStyle = `rgba(220,245,255,${0.9 * fade})`;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, 2.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (effect.kind === 'text') {
      ctx.font = '900 30px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = effect.colour;
      ctx.globalAlpha = fade;
      ctx.fillText(effect.text, effect.x, effect.y);
      ctx.globalAlpha = 1;
    }
  }
}
