// Ember Fist Duel — boots the game, wires input/render/loop.
// One job: own the canvas, the frame loop and the draw order.

(function main() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  Input.attach(canvas);
  Game.boot();

  const shot = Shots.fromUrl();
  if (shot > 0) Shots.apply(Game, shot);

  // Expose the match for play-testing and debugging from the console.
  window.EFD = { Game, Input, CFG, FIGHTERS };

  function draw() {
    ctx.save();
    // Screen shake on heavy hits.
    if (Game.shake > 0) {
      const s = Game.shake;
      ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
    }
    Render.drawStage(ctx, Game.time, Game.rng);
    Render.drawFighter(ctx, Game.p2, Game.time);
    Render.drawFighter(ctx, Game.p1, Game.time);
    Render.drawParticles(ctx, Game.particles);
    Render.drawDamageNumbers(ctx, Game.damageTexts);
    Render.drawHUD(ctx, Game);
    if (Game.phase === 'menu') {
      Game.startButton = Render.drawMenu(ctx, Game, Game.time);
    } else if (Game.phase === 'matchOver') {
      Game.rematchButton = Render.drawMatchOver(ctx, Game);
    } else if (Game.banner) {
      Render.banner(ctx, Game.banner.text, Game.banner.sub, Game.banner.colour);
    }
    if (Game.paused) Render.drawPaused(ctx);
    ctx.restore();
  }

  function frame() {
    if (!Game.frozen) Game.step();
    draw();
    Input.endFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
