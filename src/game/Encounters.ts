import Phaser from "phaser"
import { paint, Dog } from "./Cast"
import { Parasite } from "./Parasite"
import { Soundscape } from "./Soundscape"

const nest = 4180
const roost = 4960
export const trail = 3780
export const clearing = 4550
export const forestEdge = 5520

function batFrames(scene: Phaser.Scene) {
  for (let i = 0; i < 16; i++) {
    paint(scene, "roost" + i, 300, 160, (c) => {
      const beat = Math.sin((i * Math.PI) / 8)
      c.translate(150, 84)
      for (const side of [1, -1]) {
        c.save()
        c.scale(side, 1)
        c.save()
        const lag = Math.sin(((i - 2) * Math.PI) / 8 + side * 0.12)
        const y = -40 + beat * 22
        const tip = -26 + lag * 45
        c.scale(0.88 - 0.11 * beat, 1)
        c.fillStyle = "#19121b"
        c.fill(
          new Path2D(
            `M0 6 Q35 -35 65 ${y} Q106 ${y - 18} 143 ${tip} Q119 ${tip + 2} 114 ${32 + lag * 20} Q90 ${4 + beat * 19} 80 ${43 + beat * 12} Q56 ${14 + beat * 13} 49 53 Q31 34 8 45Z`,
          ),
        )
        c.lineWidth = 3
        c.strokeStyle = "#07090e"
        for (const [x, end] of [
          [114, 32 + lag * 20],
          [80, 43 + beat * 12],
          [49, 53],
        ]) {
          c.stroke(new Path2D(`M0 6 Q32 -29 65 ${y} L${x} ${end}`))
        }
        c.stroke(
          new Path2D(
            `M0 6 Q35 -35 65 ${y} Q106 ${y - 18} 143 ${tip} M62 ${y} l7 -10 -1 9`,
          ),
        )
        c.lineWidth = 1
        c.strokeStyle = "#5b3335"
        c.stroke(
          new Path2D(
            `M60 ${y + 4} l-6 21 9 10 -3 13 M54 ${y + 25} l-14 3 M68 ${y + 8} l18 15 13 -3`,
          ),
        )
        c.restore()
        c.strokeStyle = "#09070c"
        for (let j = 0; j < 6; j++) {
          c.stroke(
            new Path2D(
              `M10 -19 Q${42 + j * 5} ${-40 + j * 8} ${17 + j * 4 + beat * 6} ${51 + j * 3}`,
            ),
          )
        }
        c.fillStyle = "#08090c"
        c.fill(
          new Path2D(
            "M0 -71 L17 -42 L14 -30 Q31 -20 21 21 L32 55 L14 46 L7 60 L-2 64 L-2 -71Z",
          ),
        )
        c.shadowBlur = 9
        c.shadowColor = "#ff5836"
        c.fillStyle = "#ffae72"
        for (const [x, a, r] of [
          [10, 37, 3],
          [16, 31, 2],
          [6, -4, 2],
          [11, -12, 3],
          [17, -18, 1.8],
        ]) {
          c.beginPath()
          c.arc(x, a, r, 0, 7)
          c.fill()
        }
        c.restore()
      }
    })
  }
}

export class Encounters {
  private crawler: Parasite
  private bat: Phaser.GameObjects.Image
  private threads: Phaser.GameObjects.Graphics
  private drop = 0
  private alert = false
  private sound: Soundscape
  private fail: (checkpoint: number) => void
  constructor(
    scene: Phaser.Scene,
    ground: Phaser.Physics.Arcade.StaticGroup,
    boy: Phaser.Physics.Arcade.Sprite,
    sound: Soundscape,
    fail: (checkpoint: number) => void,
  ) {
    this.sound = sound
    this.fail = fail
    this.crawler = new Parasite(scene, nest, 455, () => sound.warning())
    scene.physics.add.collider(this.crawler, ground)
    scene.physics.add.overlap(boy, this.crawler, () => fail(trail))
    batFrames(scene)
    this.threads = scene.add.graphics().setDepth(-0.2)
    this.bat = scene.add.image(roost, 160, "roost0")
    paint(scene, "blight", 1820, 540, (c) => {
      const shade = c.createLinearGradient(0, 0, 340, 0)
      shade.addColorStop(0, "#301d3600")
      shade.addColorStop(1, "#301d3666")
      c.fillStyle = shade
      c.fillRect(0, 0, 1820, 540)
      const r = new Phaser.Math.RandomDataGenerator(["spores"])
      for (const anchor of [380, 575, 1110, 1390, 1480]) {
        for (let j = 0; j < 18; j++) {
          c.strokeStyle = "#150f1acd"
          c.lineWidth = r.between(1, 4)
          const x = anchor + r.between(-70, 70)
          const y = r.between(80, 268)
          c.beginPath()
          c.moveTo(anchor, 0)
          c.bezierCurveTo(x + 65, 65, x - 50, 90, x, y)
          c.stroke()
          c.fillStyle = "#1d121e"
          c.beginPath()
          c.ellipse(x, y, 4, 10, 0, 0, 7)
          c.fill()
          c.fillStyle = "#f39861"
          c.fillRect(x - 1, y + 3, 2, 4)
        }
        for (let j = 0; j < 24; j++) {
          const x = anchor + r.between(-86, 86)
          c.fillStyle = "#201926"
          c.beginPath()
          c.ellipse(x, 480, 5, r.between(4, 30), r.frac() - 0.5, 0, 7)
          c.fill()
          c.fillStyle = "#ea8455"
          c.fillRect(x, 465 + r.between(-5, 9), 2, 2)
        }
      }
      // Fade the blight out where the infected forest gives way to the clearing.
      const fade = c.createLinearGradient(1480, 0, 1820, 0)
      fade.addColorStop(0, "#00000000")
      fade.addColorStop(1, "#000000ff")
      c.globalCompositeOperation = "destination-out"
      c.fillStyle = fade
      c.fillRect(1480, 0, 340, 540)
      c.globalCompositeOperation = "source-over"
    })
    scene.add.image(3700, 0, "blight").setOrigin(0).setDepth(-1.5)
  }

  update(
    time: number,
    ms: number,
    boy: Phaser.Physics.Arcade.Sprite,
    dog: Dog,
  ) {
    this.crawler.update(boy, ms)
    const dx = Math.abs(boy.x - roost)
    if (dx < 260 && !this.alert) {
      this.sound.warning()
      this.alert = true
    }
    if (dx > 340) this.alert = false
    this.drop = Phaser.Math.Clamp(
      this.drop + ((this.alert ? 1 : -1) * ms) / 680,
      0,
      1,
    )
    const y =
      156 +
      220 * Phaser.Math.Easing.Sine.InOut(this.drop) +
      Math.sin(time * 0.006) * 3
    this.bat.setY(y).setTexture("roost" + (Math.floor(time / 54) % 16))
    this.threads.clear().lineStyle(3, 0x15101a)
    for (let i = -2; i <= 2; i++)
      this.threads.lineBetween(roost + i * 29, 0, roost + i * 3, y - 43)
    if (this.alert) {
      for (let i = 0; i < 32; i++) {
        const f = (time * 0.0005 + i * 0.618) % 1
        const x = roost + Math.sin(i * 17 + f * 2) * (35 + i * 2)
        this.threads
          .fillStyle(0xffb468, (1 - f) * 0.85)
          .fillCircle(x, y + 20 + f * 76, i % 3 === 0 ? 1.8 : 1)
      }
    }
    // Only the central hanging body and tendrils occupy the walking plane.
    const body = boy.body as Phaser.Physics.Arcade.Body
    if (dx < 46 && body.top < y + 67 && body.bottom > y - 65)
      this.fail(clearing)
    if (boy.x < trail - 40 || boy.x > forestEdge) return
    const gap = this.crawler.x - dog.x
    const dir = Math.sign(boy.x - dog.x)
    const danger = Math.abs(gap) < 270 || Math.abs(boy.x - this.crawler.x) < 270
    const across = gap * dir > 0 && (boy.x - this.crawler.x) * dir > 0
    if (danger && across) {
      dog.station(boy.x + dir * 30, boy.x, ms, false)
      if (Math.abs(gap) < 87 && dog.y >= 456) dog.setVelocityY(-402)
    } else if (danger && (boy.x - this.crawler.x) * (boy.flipX ? -1 : 1) < 0) {
      // Wait behind the boy while he judges the jump.
      const side = boy.flipX ? 1 : -1
      dog.station(boy.x + side * 78, this.crawler.x, ms, false)
    } else if (Math.abs(boy.x - roost) < 330 || danger) {
      dog.station(boy.x - (boy.flipX ? -1 : 1) * 72, boy.x, ms, false)
    } else dog.follow(boy, ms)
    if (Math.abs(dog.x - roost) < 125) dog.lowerHead()
  }
}
