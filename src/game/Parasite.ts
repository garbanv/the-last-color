import Phaser from "phaser"
import { paint } from "./Cast"

type Phase = "idle" | "warning" | "lunging" | "recovering"

export class Parasite extends Phaser.Physics.Arcade.Sprite {
  private phase: Phase = "idle"
  private elapsed = 0
  private direction = 1
  private home: number
  private cue?: () => void

  constructor(scene: Phaser.Scene, x: number, y: number, cue?: () => void) {
    for (const phase of ["idle", "warning", "lunging", "recovering"] as const) {
      for (let i = 0; i < 8; i++) {
        paint(scene, "parasite-" + phase + i, 68, 46, (c) => {
          const t = (i * Math.PI) / 4
          const coil = phase === "warning"
          const h = coil ? 12 : phase === "recovering" ? 5 : 9
          c.translate(34, 42 - h)
          c.strokeStyle = c.fillStyle = "#0d0b10"
          for (let j = 0; j < 7; j++) {
            const root = j * 4 - 12
            const tip = root * 2 + Math.cos(t + j) * 4
            c.lineWidth = 2
            c.beginPath()
            c.moveTo(root, 0)
            c.quadraticCurveTo(
              tip,
              coil ? -30 : -12 + Math.sin(j + t) * 6,
              tip + 3,
              j % 2 ? h : coil ? -23 : -7,
            )
            c.stroke()
          }
          c.beginPath()
          c.ellipse(0, 0, coil ? 13 : 18, h, 0, 0, Math.PI * 2)
          c.fill()
          c.fillStyle = coil
            ? "#fff0c1"
            : phase === "recovering"
              ? "#6b3940"
              : "#ee8156"
          c.shadowBlur = coil ? 10 : 4
          c.shadowColor = "#fc522a"
          for (let j = 0; j < 3; j++) {
            c.beginPath()
            c.arc(10 - j * 5, -1, coil ? 2.3 + Math.sin(t) * 0.5 : 1.55, 0, 7)
            c.fill()
          }
        })
      }
    }
    super(scene, x, y, "parasite-idle0")
    this.home = x
    this.cue = cue
    scene.add.existing(this)
    scene.physics.add.existing(this)
    this.setSize(30, 18)
      .setOffset(19, 24)
      .setDepth(1)
      .setCollideWorldBounds(true)
  }

  private enter(phase: Phase) {
    this.phase = phase
    this.elapsed = 0
  }

  update(player: Phaser.Physics.Arcade.Sprite, delta: number) {
    const dx = player.x - this.x
    this.elapsed += delta
    switch (this.phase) {
      case "idle":
        this.setFlipX(dx < 0)
        if (Math.abs(dx) <= 190 && Math.abs(player.y - this.y) < 75) {
          this.direction = dx < 0 ? -1 : 1
          this.enter("warning")
          this.cue?.()
        } else if (Math.abs(this.home - this.x) > 2) {
          this.setVelocityX(Math.sign(this.home - this.x) * 42)
        } else this.setVelocityX(0)
        break
      case "warning":
        this.setVelocityX(0)
        if (this.elapsed >= 460) {
          this.enter("lunging")
          this.setVelocity(230 * this.direction, -100)
        }
        break
      case "lunging":
        if (this.elapsed >= 420 || Math.abs(this.x - this.home) > 135) {
          this.setVelocityX(0)
          this.enter("recovering")
        }
        break
      case "recovering":
        if (this.elapsed >= 1200) this.enter("idle")
    }
    this.setTexture(
      "parasite-" +
        this.phase +
        (Math.floor(this.elapsed / (this.phase === "warning" ? 45 : 95)) % 8),
    )
  }
}
