import Phaser from 'phaser';
import type { Stage } from './levels';

export function drawSky(scene: Phaser.Scene, stage: Stage, chapter: number): void {
  const g = scene.add.graphics().setDepth(-10);
  g.fillStyle(stage.sky).fillRect(0, 0, 960, 540);
  const moonX = 735 - chapter * 78;
  g.fillStyle(stage.accent, 0.06).fillCircle(moonX, 133, 98);
  g.fillStyle(stage.accent, 0.10).fillCircle(moonX, 133, 74);
  g.fillStyle(stage.accent, 0.90).fillCircle(moonX, 133, 47);
  if (chapter > 1) g.fillStyle(stage.sky).fillCircle(moonX + 17, 120, 42);
  for (let i = 1; i <= 72; i++) {
    const x = (i * 173 + chapter * 37) % 958;
    const y = (i * i * 17 + i * 41) % 340;
    g.fillStyle(0xffefd3, i % 3 === 0 ? 0.73 : 0.32).fillCircle(x, y, i % 5 === 0 ? 2 : 1);
  }
  for (let layer = 0; layer < 2; layer++) {
    const pts = [new Phaser.Geom.Point(0, 540)];
    for (let i = 0; i <= 16; i++) {
      const y = 350 + layer * 86 - 85 * Math.abs(Math.sin(i * 0.69 + chapter + layer)) - 25 * Math.sin(i * 2);
      pts.push(new Phaser.Geom.Point(i * 60, y));
    }
    pts.push(new Phaser.Geom.Point(960, 540));
    g.fillStyle(layer ? 0x111c31 : stage.ridge, layer ? 0.74 : 0.68).fillPoints(pts, true);
  }
}

export function island(scene: Phaser.Scene, x: number, y: number, w: number, color: number, kind: string) {
  const g = scene.add.graphics({ x, y });
  const half = w / 2;
  g.fillStyle(0x18263a).fillPoints([
    new Phaser.Geom.Point(-half, 0), new Phaser.Geom.Point(half, 0),
    new Phaser.Geom.Point(half - 13, 16), new Phaser.Geom.Point(w * 0.18, 23),
    new Phaser.Geom.Point(-w * 0.12, 34), new Phaser.Geom.Point(-half + 9, 16)
  ], true);
  g.fillStyle(color).fillRoundedRect(-half, -1, w, 6, 3);
  g.fillStyle(0xffffff, 0.3).fillRect(-half + 8, 0, w * 0.32, 2);
  if (kind === 'spring') {
    g.lineStyle(3, 0x64ffe0);
    for (const dx of [-24, 0, 24]) g.strokePoints([new Phaser.Geom.Point(dx - 7, 16), new Phaser.Geom.Point(dx, 9), new Phaser.Geom.Point(dx + 7, 16)], false);
  } else if (kind === 'glass') {
    g.lineStyle(2, 0xffb5d4).strokePoints([new Phaser.Geom.Point(-10, 2), new Phaser.Geom.Point(-4, 9), new Phaser.Geom.Point(-8, 13), new Phaser.Geom.Point(3, 20)], false);
  }
  return g;
}
