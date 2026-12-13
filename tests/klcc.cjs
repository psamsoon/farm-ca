// Renders the KLCC Park map: a top-down picture for the map file, plus a few in-game views.
const { open } = require('./harness.cjs');
const fs = require('fs');
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 });
  fs.mkdirSync('shots', { recursive: true });
  await page.evaluate(() => { window.__hs.loadMap('klcc'); });
  await page.waitForTimeout(900);
  const png = await page.evaluate(() => {
    const g = window.__hs, T = window.THREE, r = g.renderer;
    const cam = new T.OrthographicCamera(-43, 43, 43, -43, 1, 300);
    cam.position.set(0, 120, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0);
    const fog = g.scene.fog; g.scene.fog = null;
    r.setPixelRatio(1); r.setSize(1536, 1536, false); r.clear(); r.render(g.scene, cam);
    const url = r.domElement.toDataURL('image/png');
    g.scene.fog = fog; window.dispatchEvent(new Event('resize'));
    return url;
  });
  fs.writeFileSync('shots/klcc-topdown.png', Buffer.from(png.split(',')[1], 'base64'));
  await page.evaluate(() => { const g = window.__hs; g.input.noLock(); g.begin('herd', 'easy', 'klcc'); g.freezeT = 9999; });
  await page.waitForTimeout(500);
  await page.evaluate(() => { document.getElementById('hud').hidden = true; });
  const views = [
    ['klcc-herd-spawn', 0, 32, 0, 0.08], ['klcc-overview', 0, 18, 0, 0.12],
    ['klcc-lake', -1, -2, -1.9, 0.05], ['klcc-site-a', -26, -19, 0, 0.05],
    ['klcc-site-b', 24, -19, 0, 0.05], ['klcc-defenders', 0, -26, Math.PI, 0.1],
  ];
  for (const [name, x, z, yaw, pitch] of views) {
    await page.evaluate(([x, z, yaw, pitch]) => { const p = window.__hs.player; p.pos.set(x, 0, z); p.yaw = yaw; p.pitch = pitch; }, [x, z, yaw, pitch]);
    await page.waitForTimeout(350);
    await page.screenshot({ path: `shots/${name}.jpg`, type: 'jpeg', quality: 88 });
  }
  console.log('errors:', errors.slice(0, 6));
  await browser.close();
})();
