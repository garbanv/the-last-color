import Phaser from "phaser"
import { paint, Dog } from "./Cast"
import { Pushable } from "./Pushable"
import { Soundscape } from "./Soundscape"

type Scene = Phaser.Scene
type Actor = Phaser.Physics.Arcade.Sprite
type Brush = CanvasRenderingContext2D
const amber = 0xffdb8b
const shelf = 2610,
  invitation = 3110,
  paw = 3300
const floor = 480

export function stone(c: Brush, w: number, h: number) {
  c.fillStyle = "#192726"
  c.fill(
    new Path2D(
      `M0 5 L7 0 H${w - 6} L${w} 7 V${h - 4} L${w - 10} ${h} H5 L0 ${h - 8}Z`,
    ),
  )
  c.fillStyle = "#33433b"
  c.fill(new Path2D(`M2 5 L8 1 H${w - 6} L${w - 12} 7 L8 10 L5 ${h - 8}Z`))
  c.strokeStyle = "#0d1919"
  c.lineWidth = 2
  for (let y = 39; y < h - 5; y += 40) {
    c.beginPath()
    c.moveTo(0, y)
    c.lineTo(w * 0.44, y - 2)
    c.lineTo(w, y + 1)
    c.stroke()
  }
  for (let i = 0; i < w; i += 2) {
    c.fillStyle = i % 6 ? "#425441" : "#70805a"
    c.fillRect(i, 2, 2, 2 + Math.sin(i * 0.22) * 2 + Math.cos(i * 3) * 2)
  }
}
export function mark(c: Brush, x: number, y: number, kind: string) {
  c.save()
  c.translate(x, y)
  c.strokeStyle = c.fillStyle = "#ebd095"
  c.lineWidth = 2
  c.lineCap = "round"
  if (kind === "paw") {
    for (const [a, b] of [
      [-9, -3],
      [-3, -9],
      [4, -9],
      [10, -3],
      [0, 5],
    ]) {
      c.beginPath()
      c.ellipse(a, b, b === 5 ? 7 : 2.5, b === 5 ? 5 : 3.6, 0, 0, 7)
      c.fill()
    }
  } else if (kind === "bow") {
    c.beginPath()
    c.arc(5, -6, 5, 0, 7)
    c.fill()
    c.stroke(
      new Path2D("M-8 9 L-7 1 L0 -3 L9 6 M-7 1 L3 3 L-1 10 H6 M1 -7 L12 -8"),
    )
  } else {
    c.stroke(new Path2D("M0 -12 L10 0 L0 12 L-10 0Z M0 -5 L4 0 L0 5 L-4 0Z"))
  }
  c.restore()
}

export function plateMarker(
  scene: Scene,
  x: number,
  y: number,
  kind: string,
) {
  paint(scene, kind, 86, 108, (c) => {
    c.fillStyle = "#293a34"
    c.fill(new Path2D("M18 105 L23 23 L38 11 L58 18 L67 105 Z"))
    mark(c, 43, 35, kind)
    c.fillStyle = "#171f1e"
    c.fillRect(0, 98, 86, 10)
  })
  scene.add.image(x, y, kind).setOrigin(0.5, 1).setDepth(-0.45)
}

export class Gate {
  private slab: Phaser.Physics.Arcade.Image
  private opened = false
  private scene: Scene
  readonly x: number
  private sound: Soundscape
  constructor(scene: Scene, x: number, actors: Actor[], sound: Soundscape) {
    this.scene = scene
    this.x = x
    this.sound = sound
    paint(scene, "lintel", 178, 360, (c) => {
      c.fillStyle = "#192725"
      c.fill(
        new Path2D(
          "M42 163 L52 147 L28 126 L17 84 L50 105 L58 0 H115 L121 83 L174 43 L135 121 L115 154 L139 163Z",
        ),
      )
      c.fillStyle = "#3a4838"
      c.fill(new Path2D("M60 0 L56 103 L72 144 L60 163 L81 136 L68 97 L74 0Z"))
      c.strokeStyle = "#203431"
      for (let i = 0; i < 7; i++) {
        c.lineWidth = 1 + (i % 3)
        c.stroke(
          new Path2D(`M${18 + i * 19} 0 q${i * 7 - 20} ${120 + i * 36} 34 44`),
        )
      }
      c.translate(25, 139)
      stone(c, 128, 40)
      for (let i = 0; i < 26; i++) {
        c.fillStyle = "#22342b"
        c.fillRect(5 * i, 32, 2, 8 + 14 * Math.sin(i) ** 2)
      }
      for (const x of [19, 108]) {
        c.strokeStyle = "#b9a170"
        c.lineWidth = 2
        c.beginPath()
        c.arc(x, 21, 9, 0, 7)
        c.stroke()
      }
    })
    scene.add.image(x, 120, "lintel").setOrigin(0.5, 0).setDepth(-0.65)
    paint(scene, "gate", 76, 200, (c) => {
      stone(c, 76, 200)
      c.strokeStyle = "#526150"
      c.lineWidth = 2
      c.strokeRect(10, 10, 56, 180)
      for (const y of [26, 101, 175]) mark(c, 38, y, "diamond")
    })
    this.slab = scene.physics.add.staticImage(x, 380, "gate")
    for (const actor of actors) scene.physics.add.collider(actor, this.slab)
  }
  open(instant = false) {
    if (this.opened) return
    this.opened = true
    if (instant) {
      this.slab.setY(190).refreshBody()
      return
    }
    this.sound.release()
    this.scene.tweens.add({
      targets: this.slab,
      y: 190,
      duration: 1150,
      ease: "Sine.inOut",
      onUpdate: () => this.slab.refreshBody(),
    })
  }
}

export class Puzzles {
  private block: Pushable
  private first: Gate
  private second: Gate
  private lights: Phaser.GameObjects.Graphics
  private raised = false
  private paired = false
  private hold = 0
  private scrape = 0
  private arrived = false
  private scene: Scene
  private boy: Actor
  private dog: Dog
  private sound: Soundscape
  constructor(scene: Scene, boy: Actor, dog: Dog, sound: Soundscape) {
    this.scene = scene
    this.boy = boy
    this.dog = dog
    this.sound = sound
    this.first = new Gate(scene, 2780, [boy, dog], sound)
    this.second = new Gate(scene, 3460, [boy, dog], sound)
    paint(scene, "slider", 104, 62, (c) => {
      stone(c, 104, 62)
      mark(c, 51, 31, "diamond")
      c.strokeStyle = "#baac7b"
      c.lineWidth = 2
      c.stroke(new Path2D("M75 25 l6 6 -6 6 M82 25 l6 6 -6 6"))
    })
    this.block = new Pushable(scene, 2220, 449, "slider", {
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
    paint(scene, "shelf", 150, 34, (c) => stone(c, 150, 34))
    const platform = scene.physics.add.staticImage(shelf, 363, "shelf")
    scene.physics.add.collider(boy, platform)
    const cords = scene.add.graphics().setDepth(-0.55)
    cords.lineStyle(2, 0x293832)
    for (const x of [2548, 2672]) {
      cords.lineBetween(x, 0, x, 372)
      for (let y = 337; y < 356; y += 5)
        cords.lineBetween(x - 5, y, x + 5, y + 2)
    }
    cords.lineBetween(2160, 479, 2510, 479)
    for (let i = 2170; i <= 2510; i += 12) cords.lineBetween(i, 477, i, 484)
    for (const [x, y, kind] of [
      [shelf, 346, "diamond"],
      [invitation, floor, "bow"],
      [paw, floor, "paw"],
    ] as const)
      plateMarker(scene, x, y, kind)
    paint(scene, "moth", 28, 28, (c) => {
      const glow = c.createRadialGradient(14, 14, 0, 14, 14, 14)
      glow.addColorStop(0, "#fff9c9")
      glow.addColorStop(0.15, "#ffe99a88")
      glow.addColorStop(1, "#ffeb9800")
      c.fillStyle = glow
      c.fillRect(0, 0, 28, 28)
    })
    this.lights = scene.add.graphics().setDepth(-0.1)
  }

  private plate(x: number, y: number, active: boolean, gate: Gate) {
    const g = this.lights
    const color = active ? amber : 0x9b935f
    g.fillStyle(color)
    g.fillRect(x - 42, y - (active ? 3 : 8), 84, 3)
    const top = gate.x - 45 + (x === paw ? 90 : 0)
    g.lineStyle(active ? 2 : 1, active ? amber : 0x374535)
    g.lineBetween(x + 42, y - 5, x + 52, y + 13)
    g.lineBetween(x + 52, y + 13, top, y + 13)
    g.lineBetween(top, y + 13, top, 280)
    g.fillCircle(top, 280, active ? 6 : 3)
    if (active) g.fillStyle(amber, 0.19).fillCircle(top, 280, 14)
  }

  restore() {
    this.raised = this.paired = this.arrived = true
    this.block.disable()
    this.first.open(true)
    this.second.open(true)
  }

  update(
    ms: number,
    direction: number,
    ground: boolean,
    low: boolean,
    follow: boolean,
  ) {
    const { block, boy, dog } = this
    const stone = block.image
    const body = boy.body as Phaser.Physics.Arcade.Body
    this.lights.clear()
    if (!this.raised) {
      // Ground-level contact pushes the stone either way until a solid body stops it.
      if (ground) block.push(boy, direction, ms, low)
      if (
        ground &&
        Math.abs(body.bottom - 346) < 2 &&
        Math.abs(boy.x - shelf) < 42
      ) {
        this.raised = true
        this.first.open()
        this.scene.tweens.add({
          targets: stone,
          y: 518,
          duration: 700,
          onUpdate: () => block.refresh(),
          onComplete: () => block.disable(),
        })
      }
    }
    this.plate(shelf, 346, this.raised, this.first)
    const onStone = ground && Math.abs(boy.x - invitation) < 42
    const calling = onStone && low && Math.abs(body.velocity.x) < 6
    const pawDown = Math.abs(dog.x - paw) < 34 && dog.y > 450
    if (!this.paired) {
      this.hold = calling && pawDown ? this.hold + ms : 0
      if (this.hold >= 580) {
        this.paired = true
        this.second.open()
      }
    }
    this.plate(invitation, 480, this.paired || calling, this.second)
    this.plate(paw, 480, this.paired || pawDown, this.second)
    if (!this.raised && (boy.x > stone.x - 95 || dog.x > stone.x - 85)) {
      dog.station(stone.x - 130, boy.x, ms, false)
    } else if (calling) {
      dog.station(paw, boy.x, ms, true)
    } else if (follow) dog.follow(boy, ms)
    if (this.paired && !this.arrived && Math.min(boy.x, dog.x) > 3520) {
      this.arrived = true
      this.sound.rustle()
      // The clearing responds only when both friends have crossed.
      for (let i = 0; i < 32; i++) {
        const moth = this.scene.add
          .image(3560 + Math.random() * 190, 472, "moth")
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
