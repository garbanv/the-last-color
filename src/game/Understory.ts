import Phaser from "phaser"
import { paint, Dog } from "./Cast"
import { Soundscape } from "./Soundscape"

type Actor = Phaser.Physics.Arcade.Sprite
export const stump = { left: 620, right: 710, top: 454 }
const stream = { left: 1440, right: 1850 }

export class Understory {
  readonly sound: Soundscape
  private plants: Phaser.GameObjects.Image[] = []
  private drift: Phaser.GameObjects.Image[] = []
  private fog: Phaser.GameObjects.Image[] = []
  private water: Phaser.GameObjects.Graphics
  private rings: { x: number; age: number }[] = []
  private tracks = new Map<
    Actor,
    { x: number; ground: boolean; distance: number }
  >()
  private breath = 0
  private looking = false
  private ahead = 0
  constructor(scene: Phaser.Scene) {
    this.sound = new Soundscape(scene)
    paint(scene, "mist", 600, 150, (c) => {
      c.scale(1, 0.25)
      const g = c.createRadialGradient(300, 300, 0, 300, 300, 300)
      g.addColorStop(0, "#fff9d967")
      g.addColorStop(1, "#e1efd000")
      c.fillStyle = g
      c.fillRect(0, 0, 600, 600)
    })
    for (let i = 0; i < 13; i++)
      this.fog.push(
        scene.add.image(i * 320, 230 + (i % 3) * 70, "mist").setDepth(-2.5),
      )
    paint(scene, "frond", 84, 60, (c) => {
      c.fillStyle = "#132823"
      for (let i = 0; i < 13; i++) {
        c.save()
        c.translate(42, 60)
        c.rotate((i - 6) * 0.23)
        const h = 30 + 20 * Math.sin(i * 17) ** 2
        c.fill(new Path2D(`M0 0 Q-10 -25 6 -${h} Q4 -12 0 0`))
        c.restore()
      }
    })
    for (const x of [
      25, 330, 358, 510, 780, 917, 1370, 1408, 1872, 1910, 2110, 2710, 2880,
      2970, 3390, 3590, 3690,
    ]) {
      this.plants.push(
        scene.add
          .image(x, 483, "frond")
          .setOrigin(0.5, 1)
          .setDepth(-0.5)
          .setScale(0.48 + Math.random() * 0.42),
      )
    }
    paint(scene, "leaf", 14, 8, (c) => {
      c.fillStyle = "#847c46"
      c.fill(new Path2D("M0 7Q3 -2 14 1Q9 9 0 7"))
    })
    for (let i = 0; i < 130; i++)
      this.drift.push(scene.add.image(0, 0, "leaf").setDepth(-0.3))
    paint(scene, "rootStep", 90, 28, (c) => {
      c.fillStyle = "#101b1a"
      c.fill(new Path2D("M0 28L1 3L15 0H82L90 5V28Z"))
      c.fillStyle = "#42553c"
      c.fill(new Path2D("M0 0H90L87 7L42 4L15 9L0 5Z"))
      c.fillStyle = "#273932"
      for (let x = 6; x < 88; x += 9) c.fillRect(x, 8, 2, Math.random() * 18)
    })
    scene.add
      .image(stump.left, stump.top, "rootStep")
      .setOrigin(0)
      .setDepth(-0.4)
    paint(scene, "pool", 410, 55, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 55)
      g.addColorStop(0, "#bbdacb")
      g.addColorStop(0.24, "#547d77")
      g.addColorStop(1, "#142c2b")
      c.fillStyle = g
      c.fillRect(0, 0, 410, 55)
      for (let i = 0; i < 440; i++) {
        c.fillStyle = i % 2 ? "#b5dfcd32" : "#1c373430"
        c.fillRect(
          Math.random() * 410,
          Math.random() * 55,
          Math.random() * 46,
          1,
        )
      }
      c.globalCompositeOperation = "destination-in"
      c.fill(new Path2D("M0 17 Q55 -12 405 6 L410 24 L380 55 H24Z"))
    })
    scene.add
      .image(stream.left, 466, "pool")
      .setOrigin(0)
      .setDepth(1)
      .setAlpha(0.82)
    this.water = scene.add.graphics().setDepth(2)
  }

  update(time: number, ms: number, boy: Actor, dog: Dog) {
    const t = time * 0.001
    const cam = boy.scene.cameras.main
    const v = boy.body!.velocity.x
    this.ahead +=
      (v * 0.38 + (dog.x - boy.x) * 0.18 - this.ahead) *
      (1 - Math.exp(-ms / 340))
    const wide = Phaser.Math.Clamp(1 - Math.abs(boy.x - 1650) / 450, 0, 1)
    cam.setZoom(
      cam.zoom + (1.065 - 0.065 * wide - cam.zoom) * (1 - Math.exp(-ms / 660)),
    )
    cam.setFollowOffset(-this.ahead, 0)
    this.fog.forEach((f, i) => {
      f.x = i * 320 + 145 * Math.sin(t * 0.14 + i)
      f.alpha = 0.52 + 0.28 * Math.sin(t * 0.34 + i)
    })
    this.drift.forEach((p, i) => {
      const leaf = i % 6 === 0
      p.x =
        ((i * 373 + t * (leaf ? 29 : 9)) %
          (boy.scene.physics.world.bounds.width + 100)) -
        40 +
        13 * Math.sin(t + i)
      p.y = leaf
        ? (i * 77 + t * 36) % 485
        : 150 + ((i * 113) % 295) + 12 * Math.sin(i + t)
      p.rotation = t * (leaf ? 2 : 0.4) + i
      p.setScale(leaf ? 0.8 : 0.2, leaf ? Math.sin(i + t * 4) : 0.28)
      p.alpha = leaf ? 0.64 : 0.42 + 0.32 * Math.sin(i + t * 2)
      if (leaf && p.y > 445) p.alpha *= Math.max(0, (480 - p.y) / 35)
    })
    for (const plant of this.plants) {
      const actor =
        Math.abs(plant.x - boy.x) < Math.abs(plant.x - dog.x) ? boy : dog
      const close = Math.abs(plant.x - actor.x) < 24 && actor.y > 425
      const bend = close ? actor.body!.velocity.x * 0.002 : 0
      if (Math.abs(bend) > 0.3 && Math.abs(plant.rotation) < 0.12)
        this.sound.rustle()
      plant.rotation +=
        (bend + 0.08 * Math.sin(t * 2 + plant.x) - plant.rotation) *
        (1 - Math.exp(-ms / 95))
    }
    for (const a of [boy, dog]) {
      const body = a.body as Phaser.Physics.Arcade.Body
      const ground = body.blocked.down || body.touching.down
      const track = this.tracks.get(a) ?? { x: a.x, distance: 0, ground: true }
      track.distance += Math.abs(a.x - track.x)
      const speed = Math.abs(body.velocity.x)
      if (
        ground &&
        (!track.ground || track.distance > (speed > 165 ? 33 : 17))
      ) {
        const wet = a.x > stream.left + 12 && a.x < stream.right - 12
        if (wet) this.rings.push({ x: a.x, age: 0 })
        this.sound.step(wet, a.y < 446, a === dog)
        track.distance = 0
      }
      track.ground = ground
      track.x = a.x
      this.tracks.set(a, track)
      // Let the dog clear the low trunk before his front paws reach it.
      if (a === dog && ground && a.y > 450) {
        const gap = !a.flipX ? stump.left - body.right : body.left - stump.right
        if (
          (speed > 20 || body.blocked.left || body.blocked.right) &&
          gap >= -1 &&
          gap < speed * 0.14 + 3
        )
          a.setVelocityY(-317)
      }
    }
    this.breath -= ms
    if (this.breath <= 0 && Math.abs(dog.body!.velocity.x) > 170) {
      this.sound.pant()
      this.breath = 460
    }
    const looking = dog.texture.key.startsWith("dog-look")
    if (looking && !this.looking) this.sound.whine()
    this.looking = looking
    this.water.clear()
    this.water.fillStyle(0x86bcb5, 0.41)
    this.water.fillEllipse(1645, 484, 403, 21)
    this.water.fillStyle(0xcde6cb, 0.26)
    this.water.fillEllipse(1645, 478, 375, 6)
    for (let i = 0; i < 20; i++) {
      const y = 478 + i * 1.6
      const x = 1645 + Math.sin(4 * t + i * 24) * 9
      this.water.lineStyle(1.3, 0xeaf0ca, 0.34 - i * 0.014)
      this.water.lineBetween(x - 12, y, x + 12 + Math.sin(t + i) * 10, y)
    }
    for (let i = 0; i < 32; i++) {
      this.water.lineStyle(1, 0xe5ffeb, 0.25 + 0.18 * Math.sin(t * 3 + i))
      this.water.lineBetween(
        1480 + ((i * 83) % 300) + Math.sin(t + i) * 9,
        474 + ((i * 17) % 32),
        1497 + ((i * 83) % 300),
        474 + ((i * 17) % 32),
      )
    }
    this.rings = this.rings.filter((r) => (r.age += ms) < 820)
    for (const r of this.rings) {
      const k = r.age / 820
      this.water.lineStyle(1.3, 0xe5ffeb, 0.85 * (1 - k))
      this.water.strokeEllipse(r.x, 480, 9 + 69 * k, 2 + 11 * k)
    }
  }
}
