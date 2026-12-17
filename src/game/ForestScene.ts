import { Encounters, trail } from "./Encounters"
import { Counterweight, clearingEntry, worldEnd } from "./Counterweight"
import { Puzzles } from "./Puzzles"
import { Understory, stump } from "./Understory"
import { BoyMotion, createBoy, Dog } from "./Cast"
import { forest } from "./Forest"
import Phaser from "phaser"
import { Bacteria } from "./Bacteria"
import { Parasite } from "./Parasite"

export class ForestScene extends Phaser.Scene {
  private readonly hazards = new URLSearchParams(location.search).has("hazards")
  private motion!: BoyMotion
  private life?: Understory
  private dog?: Dog
  private player!: Phaser.Physics.Arcade.Sprite
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  private keys!: Record<string, Phaser.Input.Keyboard.Key>
  private platforms!: Phaser.Physics.Arcade.StaticGroup

  private bacteria!: Bacteria
  private parasite!: Parasite
  private isPlayerDead = false

  private crouchKey!: Phaser.Input.Keyboard.Key
  private downKey!: Phaser.Input.Keyboard.Key
  private isCrouching = false
  private crouchSpeed = 65

  private readonly worldWidth = this.hazards ? 2400 : worldEnd
  private readonly initialX = this.hazards
    ? 100
    : new URLSearchParams(location.search).has("encounters")
      ? trail
      : new URLSearchParams(location.search).has("puzzles")
        ? 2000
        : new URLSearchParams(location.search).has("clearing")
          ? clearingEntry
          : 175
  private startX = this.initialX
  private encounters?: Encounters
  private puzzles?: Puzzles
  private clearing?: Counterweight

  constructor() {
    super("ForestScene")
  }

  create() {
    this.physics.world.setBounds(0, 0, this.worldWidth, 540)
    this.isPlayerDead = false
    this.createTextures()
    this.isCrouching = false
    if (this.hazards) this.createBackground()
    else forest(this, this.worldWidth)
    this.createPlatforms()
    this.createPlayer()
    this.createControls()
    if (this.hazards) {
      this.createBacteria()
      this.createParasite()
    } else {
      this.life = new Understory(this)
      this.dog = new Dog(this, this.startX - 75)
      this.physics.add.collider(this.dog, this.platforms)
      this.puzzles = new Puzzles(this, this.player, this.dog, this.life.sound)
      if (this.startX >= trail) this.puzzles.restore()
      this.encounters = new Encounters(
        this,
        this.platforms,
        this.player,
        this.life.sound,
        (x) => this.handlePlayerDeath(x),
      )
      this.clearing = new Counterweight(
        this,
        this.player,
        this.dog,
        this.life.sound,
      )
    }
    this.input.keyboard?.once("keydown-R", this.restartRoute, this)
    this.events.once("shutdown", () =>
      this.input.keyboard?.off("keydown-R", this.restartRoute, this),
    )

    this.cameras.main.setBounds(0, 0, this.worldWidth, 540)
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08)
    this.cameras.main.setDeadzone(this.hazards ? 180 : 45, 100)
  }

  private restartRoute() {
    this.startX = this.initialX
    this.scene.restart()
  }

  private createTextures() {
    createBoy(this)
    if (this.textures.exists("ground")) return
    const ground = this.make.graphics({ x: 0, y: 0 })
    ground.fillStyle(0x202022)
    ground.fillRect(0, 0, 128, 32)
    ground.fillStyle(0x49484a)
    ground.fillRect(0, 0, 128, 3)
    ground.generateTexture("ground", 128, 32)
    ground.destroy()
  }

  private createBacteria() {
    this.bacteria = new Bacteria(this, 360, 468, 300, 520)

    // El enemigo patrulla sobre el suelo.
    this.physics.add.collider(this.bacteria, this.platforms)

    // Tocar al enemigo provoca una muerte.
    this.physics.add.overlap(this.player, this.bacteria, () =>
      this.handlePlayerDeath(),
    )
  }

  private createParasite() {
    this.parasite = new Parasite(this, 680, 460)

    // El parásito puede aterrizar sobre las plataformas.
    this.physics.add.collider(this.parasite, this.platforms)

    // Tocar al enemigo provoca la misma muerte.
    this.physics.add.overlap(this.player, this.parasite, () =>
      this.handlePlayerDeath(),
    )
  }

  private handlePlayerDeath(checkpoint = this.initialX) {
    if (this.isPlayerDead) return

    this.isPlayerDead = true
    this.startX = checkpoint

    this.physics.pause()
    this.player.setTint(0x777777)

    this.time.delayedCall(700, () => {
      this.scene.restart()
    })
  }

  private createBackground() {
    const bg = this.add.graphics()

    // Niebla distante.
    bg.fillGradientStyle(0x777779, 0x777779, 0x252527, 0x252527, 0.18)
    bg.fillRect(0, 0, this.worldWidth, 540)

    // Siluetas de tepuyes y montañas lejanas.
    bg.fillStyle(0x454548, 0.7)
    bg.fillPoints(
      [
        new Phaser.Math.Vector2(0, 330),
        new Phaser.Math.Vector2(180, 235),
        new Phaser.Math.Vector2(340, 280),
        new Phaser.Math.Vector2(500, 190),
        new Phaser.Math.Vector2(690, 285),
        new Phaser.Math.Vector2(900, 220),
        new Phaser.Math.Vector2(1100, 300),
        new Phaser.Math.Vector2(1300, 180),
        new Phaser.Math.Vector2(1510, 260),
        new Phaser.Math.Vector2(1730, 205),
        new Phaser.Math.Vector2(1950, 285),
        new Phaser.Math.Vector2(2160, 190),
        new Phaser.Math.Vector2(2400, 290),
        new Phaser.Math.Vector2(2400, 480),
        new Phaser.Math.Vector2(0, 480),
      ],
      true,
      true,
    )

    // Vegetación y troncos del primer plano.
    for (let x = 40; x < this.worldWidth; x += 180) {
      const height = Phaser.Math.Between(100, 220)
      const width = Phaser.Math.Between(12, 28)

      bg.fillStyle(0x111113, 0.95)
      bg.fillRect(x, 480 - height, width, height)

      bg.fillTriangle(
        x - 65,
        480 - height + 65,
        x + width / 2,
        480 - height - 35,
        x + width + 65,
        480 - height + 65,
      )

      bg.fillStyle(0x242426, 0.9)
      bg.fillTriangle(
        x - 35,
        480 - height + 100,
        x + width / 2,
        480 - height + 25,
        x + width + 45,
        480 - height + 100,
      )
    }

    // Raíces y vegetación en el suelo.
    bg.fillStyle(0x101012)
    for (let x = 0; x < this.worldWidth; x += 100) {
      bg.fillTriangle(x, 480, x + 30, 455, x + 45, 480)
    }

    bg.setDepth(-10)
  }

  private createPlatforms() {
    this.platforms = this.physics.add.staticGroup()

    // Suelo principal.
    for (let x = 0; x < this.worldWidth; x += 128) {
      const tile = this.platforms.create(
        x + 64,
        496,
        "ground",
      ) as Phaser.Physics.Arcade.Sprite

      tile.refreshBody()
      tile.setVisible(this.hazards)
    }

    if (!this.hazards) {
      this.addPlatform(
        stump.left,
        stump.top + 16,
        stump.right - stump.left,
      ).setVisible(false)
      this.addPlatform(1050, 422, 240).setVisible(false)
      return
    }

    // Plataformas elevadas de prueba.
    this.addPlatform(440, 420, 128)
    this.addPlatform(760, 370, 128)
    this.addPlatform(1040, 425, 128)
    this.addPlatform(1400, 390, 128)
    this.addPlatform(1770, 350, 128)
    this.addPlatform(2050, 410, 128)
  }

  private addPlatform(x: number, y: number, width: number) {
    const platform = this.add.tileSprite(x + width / 2, y, width, 32, "ground")

    this.physics.add.existing(platform, true)
    this.platforms.add(platform)
    return platform
  }

  private canStandUp(): boolean {
    const body = this.player.body as Phaser.Physics.Arcade.Body

    const standingHeight = 46
    const clearanceHeight = standingHeight - body.height

    if (clearanceHeight <= 0) return true

    const currentTop = body.top
    const standingTop = body.bottom - standingHeight

    for (const child of this.platforms.getChildren()) {
      const platform = child as Phaser.Physics.Arcade.Sprite
      const platformBody =
        platform.body as Phaser.Physics.Arcade.StaticBody | null

      if (!platformBody || !platform.active) continue

      const horizontalOverlap =
        body.right > platformBody.left && body.left < platformBody.right

      const verticalOverlap =
        standingTop < platformBody.bottom && currentTop > platformBody.top

      if (horizontalOverlap && verticalOverlap) {
        return false
      }
    }

    return true
  }

  private createPlayer() {
    this.player = this.physics.add
      .sprite(this.startX, 457, "boy_idle_0")
      .setScale(0.5)

    this.player.setCollideWorldBounds(true)
    this.player.setMaxVelocity(260, 850)
    this.player.setDragX(this.hazards ? 1400 : 1120)
    this.player.setSize(44, 92)
    this.player.setOffset(58, 10)

    this.physics.add.collider(this.player, this.platforms)

    this.motion = new BoyMotion()
  }

  private createControls() {
    if (!this.input.keyboard) return

    this.cursors = this.input.keyboard.createCursorKeys()

    this.keys = this.input.keyboard.addKeys("W,A,S,D,SPACE") as Record<
      string,
      Phaser.Input.Keyboard.Key
    >

    this.crouchKey = this.input.keyboard!.addKey(
      Phaser.Input.Keyboard.KeyCodes.S,
    )

    this.downKey = this.input.keyboard!.addKey(
      Phaser.Input.Keyboard.KeyCodes.DOWN,
    )
  }

  update(_time: number, delta: number) {
    if (this.isPlayerDead) return
    if (!this.player || !this.cursors || !this.keys) return

    const wantsToCrouch = this.crouchKey.isDown || this.downKey.isDown

    if (wantsToCrouch) {
      this.isCrouching = true
    } else if (!this.isCrouching || this.canStandUp()) {
      this.isCrouching = false
    }

    const body = this.player.body as Phaser.Physics.Arcade.Body

    if (this.isCrouching) {
      this.player.setSize(44, 56)
      this.player.setOffset(58, 46)
    } else {
      this.player.setSize(44, 92)
      this.player.setOffset(58, 10)
    }

    const left = this.cursors.left.isDown || this.keys.A.isDown

    const right = this.cursors.right.isDown || this.keys.D.isDown

    const jump =
      Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
      Phaser.Input.Keyboard.JustDown(this.keys.W) ||
      Phaser.Input.Keyboard.JustDown(this.keys.SPACE)

    if (left) {
      this.player.setAccelerationX(-1200)
      this.player.setFlipX(true)
    } else if (right) {
      this.player.setAccelerationX(1200)
      this.player.setFlipX(false)
    } else {
      this.player.setAccelerationX(0)
    }

    const grounded = body.blocked.down || body.touching.down

    if (this.life && grounded && !jump && this.player.y > 448) {
      const gap = right ? stump.left - body.right : body.left - stump.right
      if ((left || right) && gap >= -1 && gap < 3) {
        this.player.setVelocityY(-270)
      }
    }
    if (jump && grounded) {
      this.player.setVelocityY(-460)
    }

    if (this.isCrouching) {
      body.setAccelerationX(0)

      if (left) {
        body.setVelocityX(-this.crouchSpeed)
      } else if (right) {
        body.setVelocityX(this.crouchSpeed)
      } else {
        body.setVelocityX(0)
      }
    }

    this.motion.update(this.player, grounded, this.isCrouching, delta)
    this.puzzles?.update(
      delta,
      left ? -1 : right ? 1 : 0,
      grounded,
      this.isCrouching,
      this.player.x < trail - 40,
    )
    if (this.dog) this.life?.update(_time, delta, this.player, this.dog)
    this.bacteria?.update(this.player, this.isCrouching)
    this.parasite?.update(this.player, delta)
    if (this.dog) this.encounters?.update(_time, delta, this.player, this.dog)
    if (this.dog)
      this.clearing?.update(
        delta,
        left ? -1 : right ? 1 : 0,
        grounded,
        this.isCrouching,
      )
  }
}
