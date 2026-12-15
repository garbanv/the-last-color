import Phaser from "phaser"

export class Bacteria extends Phaser.Physics.Arcade.Sprite {
  private readonly minX: number
  private readonly maxX: number
  private direction = 1
  private readonly speed = 45

  private isChasing = false

  private readonly detectionRange = 180
  private readonly loseRange = 280
  private readonly chaseSpeed = 95

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    minX: number,
    maxX: number,
  ) {
    Bacteria.createTexture(scene)

    super(scene, x, y, "bacteria")

    this.minX = minX
    this.maxX = maxX

    scene.add.existing(this)
    scene.physics.add.existing(this)

    this.setSize(28, 20)
    this.setOffset(4, 8)
    this.setDepth(1)
    this.setCollideWorldBounds(true)
    this.setImmovable(true)

    const body = this.body as Phaser.Physics.Arcade.Body
    body.setAllowGravity(false)
    body.setVelocityX(this.speed)
  }

  private static createTexture(scene: Phaser.Scene) {
    if (scene.textures.exists("bacteria")) return

    const g = scene.make.graphics({ x: 0, y: 0 })

    // Cuerpo orgánico irregular.
    g.fillStyle(0x080809, 1)
    g.fillEllipse(18, 18, 25, 16)

    // Pequeñas prolongaciones.
    g.lineStyle(3, 0x080809, 1)

    g.lineBetween(8, 13, 3, 7)
    g.lineBetween(14, 10, 12, 3)
    g.lineBetween(23, 10, 27, 4)
    g.lineBetween(29, 14, 35, 10)
    g.lineBetween(8, 22, 3, 27)
    g.lineBetween(18, 25, 18, 31)
    g.lineBetween(28, 22, 34, 27)

    // Detalle mínimo para reconocer su orientación.
    g.fillStyle(0x777779, 0.8)
    g.fillCircle(13, 16, 2)

    g.generateTexture("bacteria", 38, 34)
    g.destroy()
  }

  update(player: Phaser.Physics.Arcade.Sprite, playerIsCrouching = false) {
    if (!this.active || !player.active) return

    if (playerIsCrouching) {
      this.isChasing = false

      if (this.x >= this.maxX) {
        this.direction = -1
      } else if (this.x <= this.minX) {
        this.direction = 1
      }

      this.setVelocityX(this.speed * this.direction)
      this.setFlipX(this.direction < 0)

      return
    }

    const distance = Math.abs(player.x - this.x)

    // Detectar al jugador y decidir si continúa la persecución
    if (this.isChasing) {
      if (distance > this.loseRange) {
        this.isChasing = false
      }
    } else if (distance < this.detectionRange) {
      this.isChasing = true
    }

    // Estado de persecución
    if (this.isChasing) {
      this.direction = player.x < this.x ? -1 : 1

      this.setVelocityX(this.chaseSpeed * this.direction)
      this.setFlipX(this.direction < 0)

      return
    }

    // Estado de patrulla
    if (this.x >= this.maxX) {
      this.direction = -1
    } else if (this.x <= this.minX) {
      this.direction = 1
    }

    this.setVelocityX(this.speed * this.direction)
    this.setFlipX(this.direction < 0)
  }
}
