import Phaser from 'phaser';
import { createArt } from '../art';
import { GameAudio } from '../audio';
import { GAME_HEIGHT, GAME_WIDTH, HIGH_SCORE_KEY } from '../config';

import { stages } from '../levels';
import { drawSky, island } from '../worldArt';

const STAR_TARGET = 8;

export class GameScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private stars!: Phaser.Physics.Arcade.Group;
  private enemies!: Phaser.Physics.Arcade.Group;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyW!: Phaser.Input.Keyboard.Key;
  private keySpace!: Phaser.Input.Keyboard.Key;
  private keyEscape!: Phaser.Input.Keyboard.Key;
  private scoreText!: Phaser.GameObjects.Text;
  private livesText!: Phaser.GameObjects.Text;
  private progressText!: Phaser.GameObjects.Text;
  private levelText!: Phaser.GameObjects.Text;
  private beacon!: Phaser.GameObjects.Arc;
  private beaconLabel!: Phaser.GameObjects.Text;
  private jumpUntil = -1;
  private graceUntil = -1;
  private get stage() { return stages[this.level - 1]; }
  private touch = { left: false, right: false, jump: false };
  private score = 0;
  private lives = 3;
  private level = 1;
  private invulnerableUntil = 0;
  private transitioning = false;
  private audio = new GameAudio();
  private dust!: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor() {
    super('GameScene');
  }

  init(data: object): void {
    if ('score' in data && typeof data.score === 'number') this.score = data.score;
    else this.score = 0;
    if ('lives' in data && typeof data.lives === 'number') this.lives = data.lives;
    else this.lives = 3;
    if ('level' in data && typeof data.level === 'number') this.level = data.level;
    else this.level = 1;
    this.transitioning = false;
    this.invulnerableUntil = 0;
    this.touch = { left: false, right: false, jump: false };
  }

  create(): void {
    createArt(this);
    drawSky(this, this.stage, this.level - 1);
    this.jumpUntil = this.graceUntil = -1;
    this.cameras.main.setBounds(0, 0, GAME_WIDTH, GAME_HEIGHT);
    this.physics.world.setBounds(0, 0, GAME_WIDTH, GAME_HEIGHT + 100);
    this.physics.world.setBoundsCollision(true, true, true, false);
    this.audio.start();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.audio.stop());

    this.platforms = this.physics.add.staticGroup();
    this.stars = this.physics.add.group({ allowGravity: false, immovable: true });
    this.enemies = this.physics.add.group({ allowGravity: false, immovable: true });
    this.player = this.physics.add.sprite(250, 470, 'hero-idle');
    this.player.setCollideWorldBounds(true);
    this.player.setBounce(0);
    this.player.setSize(38, 54).setOffset(13, 14);
    this.physics.add.collider(this.player, this.platforms, (_player, ledge) => this.land(ledge as Phaser.Physics.Arcade.Image));
    this.physics.add.overlap(this.player, this.stars, this.collectStar, undefined, this);
    this.physics.add.overlap(this.player, this.enemies, this.hitEnemy, undefined, this);

    this.dust = this.add.particles(0, 0, 'spark', {
      speed: { min: 60, max: 180 },
      angle: { min: 200, max: 340 },
      lifespan: 450,
      scale: { start: 0.8, end: 0 },
      gravityY: 220,
      quantity: 9,
      emitting: false
    }).setDepth(8);

    this.physics.resume();
    this.createHud();
    this.createTouchControls();
    this.buildLevel();
    const keyboard = this.input.keyboard;
    if (!keyboard) throw new Error('Keyboard input is unavailable.');
    this.cursors = keyboard.createCursorKeys();
    this.keyA = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyD = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keyW = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.keySpace = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.keyEscape = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    this.events.on(Phaser.Scenes.Events.RESUME, this.releaseTouch, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.RESUME, this.releaseTouch, this));
  }

  update(time: number): void {
    if (Phaser.Input.Keyboard.JustDown(this.keyEscape)) this.pauseGame();
    if (this.transitioning) return;

    const body = this.player.body;
    if (!body) return;
    const left = this.cursors.left.isDown || this.keyA.isDown || this.touch.left;
    const right = this.cursors.right.isDown || this.keyD.isDown || this.touch.right;
    const grounded = body.blocked.down || body.touching.down;
    const jumpPressed = Phaser.Input.Keyboard.JustDown(this.cursors.up)
      || Phaser.Input.Keyboard.JustDown(this.keyW)
      || Phaser.Input.Keyboard.JustDown(this.keySpace)
      || this.touch.jump;
    this.touch.jump = false;

    if (left === right) this.player.setVelocityX(0);
    else {
      this.player.setVelocityX(left ? -270 : 270);
      this.player.setFlipX(left);
    }
    if (jumpPressed) this.jumpUntil = time + 130;
    if (grounded && body.velocity.y >= 0) this.graceUntil = time + 95;
    if (this.jumpUntil >= time && this.graceUntil >= time) {
      this.jumpUntil = this.graceUntil = -1;
      this.player.setVelocityY(-500);
      this.audio.play('jump');
      this.dust.explode(7, this.player.x, this.player.y + 27);
    }

    if (!grounded) { this.player.anims.stop(); this.player.setTexture(body.velocity.y < 0 ? 'hero-jump' : 'hero-fall'); }
    else if (left !== right) this.player.play('hero-run', true);
    else {
      this.player.anims.stop();
      this.player.setTexture('hero-idle');
    }

    this.enemies.getChildren().forEach((child) => {
      if (!(child instanceof Phaser.Physics.Arcade.Sprite)) return;
      const enemy = child;
      const enemyBody = enemy.body;
      if (!enemyBody) return;
      if (enemy.x <= enemy.getData('left')) enemy.setVelocityX(Math.abs(enemyBody.velocity.x));
      if (enemy.x >= enemy.getData('right')) enemy.setVelocityX(-Math.abs(enemyBody.velocity.x));
      enemy.setFlipX(enemyBody.velocity.x < 0);
    });

    if (this.beaconReady() && Phaser.Math.Distance.Between(this.player.x, this.player.y, this.beacon.x, this.beacon.y) < 46) {
      this.completeLevel();
      return;
    }
    if (this.player.y > GAME_HEIGHT + 60) this.loseLife(time);
    if (time < this.invulnerableUntil) this.player.setAlpha(Math.floor(time / 90) % 2 ? 0.45 : 1);
    else this.player.setAlpha(1);
  }

  private createHud(): void {
    this.add.rectangle(GAME_WIDTH / 2, 34, 792, 44, 0x142034, 0.88)
      .setStrokeStyle(3, 0xffffff).setDepth(10);
    this.scoreText = this.add.text(160, 34, '', this.hudStyle()).setOrigin(0.5).setDepth(11);
    this.livesText = this.add.text(286, 34, '', this.hudStyle()).setOrigin(0.5).setDepth(11);
    this.progressText = this.add.text(449, 34, '', this.hudStyle()).setOrigin(0.5).setDepth(11);
    this.levelText = this.add.text(690, 34, '', this.hudStyle()).setOrigin(0.5).setDepth(11);
    this.updateHud();

    const pause = this.add.rectangle(900, 35, 66, 50, 0x244766, 0.92)
      .setStrokeStyle(3, 0xffffff).setDepth(10).setInteractive({ useHandCursor: true });
    this.add.text(900, 35, 'Ⅱ', this.hudStyle()).setOrigin(0.5).setDepth(11);
    pause.on('pointerdown', () => this.pauseGame());
  }

  private hudStyle(): Phaser.Types.GameObjects.Text.TextStyle {
    return { fontFamily: 'Trebuchet MS, sans-serif', fontSize: '19px', color: '#fff8df', fontStyle: 'bold' };
  }

  private createTouchControls(): void {
    if (!this.sys.game.device.input.touch) return;
    const addControl = (x: number, label: string, key: 'left' | 'right' | 'jump'): void => {
      const button = this.add.circle(x, 468, 39, 0x28557a, 0.82)
        .setStrokeStyle(4, 0xffffff, 0.95)
        .setDepth(15)
        .setInteractive({ useHandCursor: true });
      this.add.text(x, 468, label, {
        fontFamily: 'Trebuchet MS, sans-serif',
        fontSize: key === 'jump' ? '16px' : '27px',
        color: '#ffffff',
        fontStyle: 'bold'
      }).setOrigin(0.5).setDepth(16);
      button.on('pointerdown', () => {
        if (key === 'left') this.touch.left = true;
        else if (key === 'right') this.touch.right = true;
        else this.touch.jump = true;
      });
      const release = () => {
        if (key === 'left') this.touch.left = false;
        else if (key === 'right') this.touch.right = false;
      };
      button.on('pointerout', release);
      button.on('pointerup', release);
    };
    addControl(64, '◀', 'left');
    addControl(158, '▶', 'right');
    addControl(884, 'SALTAR', 'jump');
  }

  private releaseTouch(): void {
    this.touch.left = false;
    this.touch.right = false;
    this.touch.jump = false;
  }

  private buildLevel(): void {
    const { accent, ledges, patrols } = this.stage;
    for (const [x, y, width, kind = 'stone'] of ledges) {
      const visual = island(this, x, y, width, kind === 'spring' ? 0x64ffe0 : kind === 'glass' ? 0xffaccc : accent, kind);
      const ledge = this.platforms.create(x, y + 8, 'platform') as Phaser.Physics.Arcade.Image;
      ledge.setVisible(false).setDisplaySize(width, 16).refreshBody();
      const body = ledge.body as Phaser.Physics.Arcade.StaticBody;
      body.checkCollision.left = body.checkCollision.right = body.checkCollision.down = false;
      ledge.setData({ kind, visual });
    }
    const [endX, endY] = ledges[ledges.length - 1];
    this.beacon = this.add.circle(endX, endY - 36, 31, 0x17273b, 0.65).setStrokeStyle(3, 0x778397);
    this.beaconLabel = this.add.text(endX, endY - 82, '', { fontFamily: 'Trebuchet MS', fontSize: '13px', fontStyle: 'bold', backgroundColor: '#192637', padding: { x: 5, y: 2 } }).setOrigin(0.5);
    const starSpots = ledges.slice(1).map(([x, y], index) => ({ x: index === 7 ? x - 42 : x, y: y - 36 }));
    starSpots.forEach(({ x, y }, index) => {
      const star = this.stars.create(x, y, 'star');
      star.setScale(0.72);
      star.setDepth(2);
      this.tweens.add({ targets: star, angle: index % 2 === 0 ? 18 : -18, duration: 600 + index * 35, yoyo: true, repeat: -1 });
      this.tweens.add({ targets: star, y: y - 7, duration: 760 + index * 25, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    });

    for (const [left, right, y, speed] of patrols) {
      const enemy = this.enemies.create((left + right) / 2, y, 'baddie') as Phaser.Physics.Arcade.Sprite;
      enemy.setVelocityX(speed).setSize(26, 25).setOffset(5, 7).setDepth(3);
      enemy.setData({ left, right });
    }
    this.respawn();
    const tip = this.add.text(480, 83, this.stage.tip, {
      fontFamily: 'Trebuchet MS', fontSize: '18px', color: '#ffffff',
      backgroundColor: '#192637', padding: { x: 12, y: 5 }
    }).setOrigin(0.5).setDepth(12);
    this.tweens.add({ targets: tip, alpha: 0, delay: 3800, duration: 450, onComplete: () => tip.destroy() });
    this.updateHud();
  }

  private collectStar = (_player: unknown, object: unknown): void => {
    if (!(object instanceof Phaser.Physics.Arcade.Sprite)) return;
    const star = object;
    if (!star.active) return;
    const wasReady = this.beaconReady();
    this.score += 10;
    this.dust.explode(18, star.x, star.y);
    star.disableBody(true, true);
    this.updateHud();
    this.audio.play(!wasReady && this.beaconReady() ? 'beacon' : 'collect');
  };

  private beaconReady(): boolean {
    return STAR_TARGET - this.stars.countActive(true) >= this.stage.needed;
  }

  private land(ledge: Phaser.Physics.Arcade.Image): void {
    if (!this.player.body?.blocked.down || this.transitioning) return;
    const kind = ledge.getData('kind');
    if (kind === 'spring') {
      this.player.setVelocityY(-705);
      this.graceUntil = this.jumpUntil = -1;
      this.audio.play('spring');
      this.dust.explode(12, this.player.x, ledge.y);
    } else if (kind === 'glass' && !ledge.getData('breaking')) {
      ledge.setData('breaking', true);
      const visual = ledge.getData('visual') as Phaser.GameObjects.Graphics;
      this.tweens.add({ targets: visual, alpha: 0.3, duration: 90, yoyo: true, repeat: 2 });
      this.time.delayedCall(550, () => {
        ledge.disableBody(true, true);
        visual.setVisible(false);
        this.time.delayedCall(1800, () => {
          ledge.enableBody(false, 0, 0, true, false);
          visual.setVisible(true).setAlpha(1);
          ledge.setData('breaking', false);
        });
      });
    }
  }

  private respawn(): void {
    const [x, y] = this.stage.ledges[0];
    this.player.setPosition(x, y - 42).setVelocity(0);
    this.jumpUntil = this.graceUntil = -1;
  }

  private completeLevel(): void {
    this.transitioning = true;
    this.physics.pause();
    this.dust.explode(30, this.beacon.x, this.beacon.y);
    this.add.text(480, 245, 'Faro encendido', {
      fontFamily: 'Trebuchet MS', fontSize: '38px', color: '#fff2bc', fontStyle: 'bold',
      stroke: '#172237', strokeThickness: 6
    }).setOrigin(0.5).setDepth(20);
    this.time.delayedCall(800, () => {
      if (this.level === stages.length) this.finish(true);
      else this.scene.restart({ score: this.score, lives: this.lives, level: this.level + 1 });
    });
  }

  private hitEnemy = (): void => {
    this.loseLife(this.time.now);
  };

  private loseLife(time: number): void {
    if (time < this.invulnerableUntil || this.transitioning) return;
    this.lives -= 1;
    this.audio.play('hit');
    this.updateHud();
    if (this.lives <= 0) {
      this.finish(false);
      return;
    }
    this.invulnerableUntil = time + 1500;
    this.respawn();
    this.player.setTint(0xff8b8b);
    this.time.delayedCall(350, () => this.player.clearTint());
    this.dust.explode(10, this.player.x, this.player.y + 20);
  }

  private updateHud(): void {
    if (!this.scoreText) return;
    this.scoreText.setText('Pts  ' + this.score);
    this.livesText.setText('Vidas  ' + this.lives);
    const collected = STAR_TARGET - this.stars.countActive(true);
    this.progressText.setText('Estrellas  ' + collected + '/8');
    this.levelText.setText(this.level + ' · ' + this.stage.name);
    if (this.beacon?.active && this.beaconLabel?.active) {
      const ready = this.beaconReady();
      this.beacon.setStrokeStyle(ready ? 6 : 3, ready ? 0xffdf80 : 0x8491a3);
      this.beacon.setFillStyle(ready ? 0xffcb5b : 0x17273b, ready ? 0.42 : 0.65);
      this.beaconLabel.setText(ready ? 'ENTRAR' : 'FARO · ' + collected + '/' + this.stage.needed);
    }
  }

  private pauseGame(): void {
    if (this.transitioning) return;
    this.releaseTouch();
    this.scene.launch('PauseScene');
    this.scene.pause();
  }

  private finish(won: boolean): void {
    const best = Math.max(this.score, Number(localStorage.getItem(HIGH_SCORE_KEY) ?? '0'));
    localStorage.setItem(HIGH_SCORE_KEY, String(best));
    this.scene.start('GameOverScene', { won, score: this.score, level: this.level, best });
  }
}
