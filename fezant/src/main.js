class RunnerScene extends Phaser.Scene {
  constructor(){ super('runner'); }

  preload(){}

  create(){
    // Game constants
    this.GROUND_Y = 440;
    this.SPEED = 300;          // world scroll speed
    this.JUMP_V = -900;        // jump strength

    // Parallax bg (simple color bands)
    this.bg = this.add.tileSprite(0, 0, 960, 540, null).setOrigin(0);
    this.cameras.main.setBackgroundColor('#1b1b1d');

    // Ground (static)
    const ground = this.add.rectangle(480, this.GROUND_Y+50, 960, 200, 0x2b2b30).setOrigin(0.5);
    this.physics.add.existing(ground, true);

    // Create a quick “pheasant” texture so we don’t need assets yet
    this._makePheasantTexture();

    // Player
    this.player = this.physics.add.sprite(200, this.GROUND_Y-40, 'pheasant');
    this.player.setCollideWorldBounds(true);
    this.player.body.setGravityY(2000);
    this.player.body.setSize(40, 56).setOffset(6, 8); // tighter hitbox
    this.physics.add.collider(this.player, ground);

    // Controls
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keyZ = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Z); // dash (later)

    // Obstacles
    this.obstacles = this.physics.add.group();
    this.physics.add.collider(this.obstacles, ground);
    this.physics.add.overlap(this.player, this.obstacles, this._hit, null, this);

    // Score
    this.distance = 0;
    this.scoreText = this.add.text(16, 12, '0 m', {fontFamily:'monospace', fontSize: '20px', color:'#fff' }).setScrollFactor(0);

    // Spawn loop
    this.time.addEvent({ delay: 1200, loop: true, callback: () => this._spawnObstacle() });
  }

  update(time, dtMs){
    const dt = dtMs/1000;

    // Scroll background
    this.bg.tilePositionX += this.SPEED * dt * 0.5;

    // Runner controls
    const onFloor = this.player.body.blocked.down;
    if ((Phaser.Input.Keyboard.JustDown(this.cursors.up) || Phaser.Input.Keyboard.JustDown(this.cursors.space)) && onFloor){
      this.player.setVelocityY(this.JUMP_V);
    }

    // Slide (hold DOWN): shrink hitbox
    if (this.cursors.down.isDown && onFloor){
      this.player.setScale(1, 0.8);
      this.player.body.setSize(40, 42).setOffset(6, 22);
    } else if (this.player.scaleY !== 1){
      this.player.setScale(1);
      this.player.body.setSize(40, 56).setOffset(6, 8);
    }

    // Move obstacles left & recycle
    this.obstacles.children.iterate(o => {
      if (!o) return;
      o.x -= this.SPEED * dt;
      if (o.x < -80) o.destroy();
    });

    // Distance score
    this.distance += this.SPEED * dt * 0.06; // tune
    this.scoreText.setText(`${Math.floor(this.distance)} m`);
  }

  _spawnObstacle(){
    const h = Phaser.Math.Between(28, 60); // fence / hay bale height
    const type = Phaser.Math.Between(0, 2);
    const color = [0x6a4f2a, 0x917a4b, 0x394a7a][type]; // wood / hay / barrel
    const rect = this.add.rectangle(1000, this.GROUND_Y - h/2, 40, h, color).setOrigin(0.5,0.5);
    this.physics.add.existing(rect);
    rect.body.setAllowGravity(false).setImmovable(true);
    this.obstacles.add(rect);
  }

  _hit(){
    this.scene.restart(); // simple fail state (we’ll add death anim later)
  }

  _makePheasantTexture(){
    const g = this.make.graphics({x:0,y:0,add:false});
    // body
    g.fillStyle(0x8c4b2e); g.fillRoundedRect(0,12,52,44,10);
    // belly
    g.fillStyle(0x523124); g.fillRoundedRect(4,28,44,22,8);
    // neck
    g.fillStyle(0x2a6f73); g.fillRect(36,0,10,22);
    // beak
    g.fillStyle(0xffa11e); g.fillTriangle(46,10,62,16,46,22);
    // hat
    g.fillStyle(0x3a2a1a); g.fillRect(18,2,26,6); g.fillRect(24, -4,14,6);
    // legs
    g.fillStyle(0xff8c2a); g.fillRect(16,54,6,18); g.fillRect(34,54,6,18);
    // outline
    g.lineStyle(2,0x121212,1); g.strokeRoundedRect(0,12,52,44,10);
    g.generateTexture('pheasant', 64, 80);
    g.destroy();
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  width: 960,
  height: 540,
  parent: 'game',
  backgroundColor: '#0f1012',
  physics: { default: 'arcade', arcade: { debug: false } },
  scene: [RunnerScene]
});
