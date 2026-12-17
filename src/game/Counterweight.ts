import Phaser from "phaser"
import { paint, Dog } from "./Cast"
import { forestEdge } from "./Encounters"
import { Gate, mark, plateMarker, stone } from "./Puzzles"
import { Pushable } from "./Pushable"
import { Soundscape } from "./Soundscape"

type Scene = Phaser.Scene
type Actor = Phaser.Physics.Arcade.Sprite
const amber = 0xffdb8b
const floor = 480
const bowX = 5820
const pawX = 5960
const stoneStart = 6090
const weightX = 6320
const gateX = 6640
const plateReach = 36
const latchTime = 700

export const clearingEntry = 5700
export const worldEnd = 7000

/**
 * The Counterweight Clearing: push or pull the marked stone onto the carved
 * weight plate, then crouch on the bow plate so the dog takes the paw plate.
 * The stone and the dog together raise the exit gate.
 */
export class Counterweight {
  readonly block: Pushable
  readonly gate: Gate
  private lights: Phaser.GameObjects.Graphics
  private weightPlate: Phaser.GameObjects.Image
  private mists: Phaser.GameObjects.Image[] = []
  private motes: Phaser.GameObjects.Image[] = []
  private solved = false
  private arrived = false
  private hold = 0
  private scrape = 0
  private stoneOn = false
  private calling = false
  private pawDown = false
  private scene: Scene
  private boy: Actor
  private dog: Dog
  private sound: Soundscape

  constructor(scene: Scene, boy: Actor, dog: Dog, sound: Soundscape) {
    this.scene = scene
    this.boy = boy
    this.dog = dog
    this.sound = sound
    this.gate = new Gate(scene, gateX, [boy, dog], sound)

    paint(scene, "counterStone", 104, 62, (c) => {
      stone(c, 104, 62)
      mark(c, 51, 31, "diamond")
      c.strokeStyle = "#baac7b"
      c.lineWidth = 2
      c.stroke(new Path2D("M18 24 L12 31 L18 38 M86 24 L92 31 L86 38"))
    })
    this.block = new Pushable(scene, stoneStart, 449, "counterStone", {
      onMove: (actor, moved, ms, pulling) => {
        const frame = Math.floor(this.block.image.x / 2) % 16
        actor.setTexture((pulling ? "boy_pull_" : "boy_push_") + frame)
        if (!moved) return
        this.scrape -= ms
        if (this.scrape <= 0) {
          this.sound.slide()
          this.scrape = 270
        }
      },
    })
    // Keep the dragged stone behind the boy so his reaching arms stay visible.
    this.block.image.setDepth(-0.2)
    scene.physics.add.collider(boy, this.block.image)
    scene.physics.add.collider(dog, this.block.image)

    plateMarker(scene, bowX, floor, "bow")
    plateMarker(scene, pawX, floor, "paw")
    paint(scene, "weightplate", 172, 26, (c) => {
      c.fillStyle = "#172421"
      c.fill(new Path2D("M2 26 L10 8 L30 3 H142 L162 8 L170 26 Z"))
      c.fillStyle = "#2f4238"
      c.fill(new Path2D("M8 23 L15 11 L32 7 H140 L157 11 L164 23 Z"))
      c.strokeStyle = "#4f6350"
      c.lineWidth = 2
      c.stroke(new Path2D("M52 23 L56 9 H116 L120 23"))
      mark(c, 27, 13, "diamond")
      mark(c, 145, 13, "diamond")
    })
    this.weightPlate = scene.add
      .image(weightX, floor, "weightplate")
      .setOrigin(0.5, 1)
      .setDepth(-0.45)
    this.lights = scene.add.graphics().setDepth(-0.1)
    this.dress()
  }

  private dress() {
    const scene = this.scene
    for (const [x, y] of [
      [5660, 220],
      [5980, 260],
      [6300, 210],
      [6620, 250],
      [6940, 215],
    ] as const) {
      const mist = scene.add.image(x, y, "mist").setDepth(-2.5).setAlpha(0.55)
      this.mists.push(mist)
    }
    for (const [x, scale] of [
      [5590, 0.72],
      [5720, 0.5],
      [5880, 0.62],
      [6030, 0.46],
      [6140, 0.68],
      [6260, 0.52],
      [6400, 0.74],
      [6520, 0.48],
      [6700, 0.6],
      [6800, 0.46],
      [6890, 0.7],
      [6960, 0.54],
    ] as const) {
      scene.add
        .image(x, 483, "frond")
        .setOrigin(0.5, 1)
        .setDepth(-0.5)
        .setScale(scale)
        .setFlipX(x % 2 === 0)
    }
    // Soft drifting motes give the clearing its own quiet identity.
    for (let i = 0; i < 10; i++) {
      const mote = scene.add
        .image(
          5640 + i * 132 + (i % 3) * 24,
          180 + ((i * 73) % 230),
          "moth",
        )
        .setDepth(-0.15)
        .setScale(0.32 + (i % 4) * 0.07)
        .setAlpha(0.38 + (i % 3) * 0.1)
      this.motes.push(mote)
    }
  }

  private conduit(x: number, active: boolean, top: number) {
    const g = this.lights
    g.lineStyle(active ? 2 : 1, active ? amber : 0x374535)
    g.lineBetween(x + 42, floor - 5, x + 52, floor + 13)
    g.lineBetween(x + 52, floor + 13, top, floor + 13)
    g.lineBetween(top, floor + 13, top, 280)
    g.fillCircle(top, 280, active ? 6 : 3)
    if (active) g.fillStyle(amber, 0.19).fillCircle(top, 280, 14)
  }

  update(ms: number, direction: number, ground: boolean, low: boolean) {
    const { block, boy, dog } = this
    const stone = block.image
    const body = boy.body as Phaser.Physics.Arcade.Body
    this.lights.clear()
    if (boy.x <= forestEdge) {
      this.weightPlate.clearTint()
      return
    }

    const time = this.scene.time.now
    this.mists.forEach((mist, i) => {
      mist.x += Math.sin(time * 0.00013 + i) * 0.08
      mist.alpha = 0.46 + 0.14 * Math.sin(time * 0.0004 + i)
    })
    this.motes.forEach((mote, i) => {
      mote.y += Math.sin(time * 0.0012 + i * 1.7) * 0.18
      mote.x += Math.cos(time * 0.0006 + i * 2.3) * 0.12
      mote.alpha = 0.3 + 0.18 * Math.sin(time * 0.0017 + i)
    })

    if (!this.solved && ground) block.push(boy, direction, ms, low)
    this.stoneOn =
      this.solved ||
      (stone.active && Math.abs(stone.x - weightX) <= plateReach)

    this.calling =
      ground &&
      Math.abs(boy.x - bowX) < 42 &&
      low &&
      Math.abs(body.velocity.x) < 6
    this.pawDown = Math.abs(dog.x - pawX) < 34 && dog.y > 450
    if (!this.solved) {
      this.hold =
        this.calling && this.pawDown && this.stoneOn ? this.hold + ms : 0
      if (this.hold >= latchTime) {
        this.solved = true
        this.gate.open()
        this.scene.tweens.add({
          targets: stone,
          y: 518,
          duration: 700,
          onUpdate: () => block.refresh(),
          onComplete: () => block.disable(),
        })
      }
    }

    const g = this.lights
    const weightActive = this.stoneOn
    const pawActive = this.pawDown || this.solved
    if (weightActive) this.weightPlate.setTint(0xffe3a1)
    else this.weightPlate.clearTint()
    g.fillStyle(this.calling ? amber : 0x9b935f)
    g.fillRect(bowX - 42, floor - (this.calling ? 3 : 8), 84, 3)
    g.fillStyle(pawActive ? amber : 0x9b935f)
    g.fillRect(pawX - 42, floor - (pawActive ? 3 : 8), 84, 3)
    g.fillStyle(weightActive ? amber : 0x9b935f)
    g.fillRect(weightX - 82, floor - (weightActive ? 5 : 8), 26, 3)
    g.fillRect(weightX + 56, floor - (weightActive ? 5 : 8), 26, 3)
    this.conduit(pawX, pawActive, gateX - 45)
    this.conduit(weightX, weightActive, gateX + 45)

    if (this.calling) dog.station(pawX, boy.x, ms, true)
    else if (
      !this.solved &&
      (boy.x > stone.x - 95 || dog.x > stone.x - 85)
    ) {
      dog.station(stone.x - 130, boy.x, ms, false)
    } else dog.follow(boy, ms)

    if (this.solved && !this.arrived && Math.min(boy.x, dog.x) > gateX + 130) {
      this.arrived = true
      this.sound.rustle()
      for (let i = 0; i < 32; i++) {
        const moth = this.scene.add
          .image(gateX + 120 + Math.random() * 190, 472, "moth")
          .setDepth(0.5)
        this.scene.tweens.add({
          targets: moth,
          x: moth.x - 65 + 130 * Math.random(),
          y: 145 + Math.random() * 190,
          ease: "Sine.out",
          alpha: 0,
          delay: i * 34,
          duration: 2600 + i * 65,
          onComplete: () => moth.destroy(),
        })
      }
    }
  }
}
