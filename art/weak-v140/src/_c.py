A="    /* ---- 여기까지 공통 그림 도구 ---- */"
SH=[("OX = shk ? (","OX = shk && !XK.RDM ? ("),("OY = shk ? (","OY = shk && !XK.RDM ? (")]
SAD="[392, 330, 262, 196].forEach((f, j) => tone(f, .16, 'triangle', .045, j * .13));"
FR="let hold = null; c.frame(dt => { if (hold != null && st === 'play') { hold -= dt * 1000 / (c.speed || 1); if (hold <= 0) timeOut(); } else if (st === 'play' && c.started && c.limit - c.elapsed() <= 60) { hold = c.limit - c.elapsed(); c.pause(true); } FXL.step(dt); const end = st !== 'play';"
def END(edge,cond): return "drawFx(dt); FXL.draw(g); if (!end) { "+edge+" } FXL.drawPop(g); g.setTransform(2, 0, 0, 2, 0, 0); XK.draw(g, dt); if ("+cond+") stamp("
RED="if (hurry) FXL.edge(g, '255,70,50', .3 + (XK.RDM ? 0 : .14 * Math.sin(t * 9)));"
