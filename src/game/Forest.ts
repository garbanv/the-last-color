import Phaser from "phaser"
import { paint } from "./Cast"

export function forest(scene: Phaser.Scene, width: number) {
  function layer(
    key: string,
    rate: number,
    depth: number,
    draw: (c: CanvasRenderingContext2D, w: number) => void,
  ) {
    const w = Math.ceil(960 + (width - 960) * rate)
    // Split wide layers before uploading them to the renderer.
    let source: HTMLCanvasElement | undefined
    for (let left = 0; left < w; left += 3072) {
      const texture = key + "-" + left
      const size = Math.min(3072, w - left)
      paint(scene, texture, size, 540, (c) => {
        if (w === size) {
          draw(c, w)
          return
        }
        if (!source) {
          source = document.createElement("canvas")
          source.width = w
          source.height = 540
          draw(source.getContext("2d")!, w)
        }
        c.drawImage(source, left, 0, size, 540, 0, 0, size, 540)
      })
      scene.add
        .image(left, 0, texture)
        .setOrigin(0)
        .setScrollFactor(rate, 1)
        .setDepth(depth)
    }
  }
  layer("sky", 0.12, -6, (c, w) => {
    const sky = c.createRadialGradient(400, 200, 30, 400, 220, 590)
    sky.addColorStop(0, "#fff4cb")
    sky.addColorStop(0.6, "#a8c1ac")
    sky.addColorStop(1, "#577979")
    c.fillStyle = sky
    c.fillRect(0, 0, w, 540)
    c.fillStyle = "#809e92"
    c.fill(
      new Path2D(
        "M0 130L190 185L240 270L490 320L565 230L582 152L605 154L610 140L819 125L850 220L920 244L960 192L1170 170V540H0Z",
      ),
    )
    c.fillStyle = "#698c81"
    for (let i = 0; i < 69; i++) {
      const x = 610 + i * 3
      c.fillRect(
        x,
        141 - i * 0.22,
        1 + Math.random() * 2,
        22 + Math.random() * 95,
      )
    }
    c.fillStyle = "#eff8de"
    for (const x of [616, 620, 622, 630, 634, 637]) c.fillRect(x, 141, 2, 190)
    const mist = c.createLinearGradient(0, 135, 0, 350)
    mist.addColorStop(0, "#e2e8cc00")
    mist.addColorStop(1, "#d7e3cc")
    c.fillStyle = mist
    c.fillRect(0, 130, w, 410)
  })
  function grove(
    key: string,
    rate: number,
    depth: number,
    color: string,
    spacing: number,
  ) {
    layer(key, rate, depth, (c, w) => {
      const r = new Phaser.Math.RandomDataGenerator([key])
      const rand = (n: number) => r.frac() * n
      c.fillStyle = color
      c.strokeStyle = color
      function leaf(x: number, y: number, angle: number, len: number) {
        c.save()
        c.translate(x, y)
        c.rotate(angle)
        c.beginPath()
        c.moveTo(0, 0)
        c.bezierCurveTo(
          len * 0.35,
          -len * 0.24,
          len * 0.8,
          -len * 0.22,
          len,
          len * 0.16,
        )
        c.quadraticCurveTo(len * 0.5, len * 0.05, 0, 0)
        c.fill()
        c.restore()
      }
      function fan(x: number, y: number, size: number) {
        for (let i = 0; i < 13; i++)
          leaf(x, y, -3.35 + rand(3.6), size * (0.35 + rand(0.65)))
      }
      for (let x = 0; x < w + spacing; x += spacing * (0.7 + rand(0.6))) {
        const a = spacing * (0.055 + rand(0.085)),
          lean = rand(110) - 55
        const base = depth > 0 ? 555 : 480,
          crown = depth === -5 ? 150 + rand(220) : -40
        c.save()
        c.translate(x, base)
        const h = crown - base
        if (depth < 0)
          c.fill(
            new Path2D(
              `M${-a * 4} 0 Q${-a} -32 ${-a} -115 L${lean - a * 0.7} ${h} h${a * 1.6} Q${a * 0.4} -99 ${a * 1.5} -56 L${a * 4} 0Z`,
            ),
          )
        for (let i = 0; i < 7; i++) {
          const side = i % 2 ? 1 : -1,
            dx = side * (40 + rand(spacing)),
            y = h + rand(140)
          c.beginPath()
          c.moveTo(lean * 0.75, y + 73)
          c.quadraticCurveTo(lean + dx * 0.38, y, dx, y)
          c.lineWidth = a * 0.32
          c.stroke()
          if (depth > 0) {
            fan(lean * 0.75, y + 73, 60)
            fan(lean * 0.75 + 21, y + 67, 39)
          }
          for (let j = 0; j < 12; j++)
            fan(dx + rand(94) - 47, y + rand(40) - 20, 12 + rand(31))
          if (depth !== -5) {
            const drop = rand(210)
            c.beginPath()
            c.moveTo(dx, y)
            c.bezierCurveTo(
              dx - 20,
              y + drop,
              dx + 35,
              y + drop,
              dx + 50,
              y - 140,
            )
            c.lineWidth = 1 + rand(2)
            c.stroke()
            for (let k = 0; k < 8; k++)
              leaf(
                dx - 4,
                y + k * drop * 0.06,
                k % 2 ? 2.45 : 0.65,
                8 + rand(16),
              )
          }
        }
        if (depth < 0) fan(lean * 0.5, -120 - rand(130), a * 2)
        c.restore()
      }
      for (let x = 0; x < w; x += 5 + rand(35))
        fan(
          x,
          depth > 0 ? 552 : 492,
          depth > 0 ? 27 + rand(40) : 30 + rand(104),
        )
      if (depth < 0) {
        const mist = c.createLinearGradient(0, 155, 0, 485)
        mist.addColorStop(0, "#e9eed100")
        mist.addColorStop(0.85, depth === -5 ? "#dde9ceef" : "#d6e0bfaa")
        mist.addColorStop(1, "#b3c9b4")
        c.fillStyle = mist
        c.fillRect(0, 0, w, 540)
        // Align a break in the canopy with the falls at the stream crossing.
        const center = 625 + (rate - 0.12) * 1130
        const opening = c.createRadialGradient(
          center,
          181,
          64,
          center,
          181,
          246,
        )
        opening.addColorStop(0, "#000")
        opening.addColorStop(1, "#0000")
        c.globalCompositeOperation = "destination-out"
        c.fillStyle = opening
        c.fillRect(0, 0, w, 425)
      }
    })
  }
  grove("valley", 0.32, -5, "#719389", 40)
  grove("canopy", 0.59, -4, "#385754", 155)
  grove("roots", 0.85, -3, "#1d3736", 340)
  layer("light", 1, -2, (c, w) => {
    const r = new Phaser.Math.RandomDataGenerator(["light"])
    for (let i = 0; i < 48; i++) {
      const x = r.frac() * w
      const ray = c.createLinearGradient(x, 0, x + 78, 34)
      ray.addColorStop(0, "#fff9ce00")
      ray.addColorStop(0.5, "#fff9ce16")
      ray.addColorStop(1, "#fff9ce00")
      c.fillStyle = ray
      c.fill(new Path2D(`M${x} 0h90l-210 480h-90Z`))
    }
    for (let i = 0; i < 450; i++) {
      c.fillStyle = "#fff5c28a"
      c.beginPath()
      c.arc(r.frac() * w, r.frac() * 475, r.frac() * 1.5, 0, 7)
      c.fill()
    }
  })
  layer("soil", 1, -1, (c, w) => {
    c.fillStyle = "#101b1a"
    c.fillRect(0, 480, w, 60)
    const r = new Phaser.Math.RandomDataGenerator(["soil"])
    for (let i = 0; i < w * 2; i++) {
      const x = r.frac() * w
      c.fill(
        new Path2D(
          `M${x} 481l${r.frac() * 12 - 6} ${-r.frac() * 10}L${x + 4} 481Z`,
        ),
      )
    }
  })
  layer("fallenTree", 1, -1, (c) => {
    c.translate(1050, 406)
    c.fillStyle = "#546956"
    c.fill(
      new Path2D(
        "M-51 76 Q7 60 8 15 L36 15 Q26 57 70 76Z M170 76 Q207 52 199 21 L226 17 Q222 55 279 76Z",
      ),
    )
    c.fillStyle = "#192522"
    c.fill(
      new Path2D(
        "M0 0 H235 L240 5 L237 12 L240 29 L180 31 L112 28 L25 32 L2 29Z",
      ),
    )
    c.fillStyle = "#394637"
    c.fill(new Path2D("M0 0 H235 V5 L193 9 L115 5 L58 9 L0 5Z"))
    for (let i = 0; i < 240; i += 3) {
      c.fillStyle = "#394637"
      c.fill(
        new Path2D(`M${i} 3 l${Math.sin(i) * 8} ${-5 - Math.cos(i) * 7} l4 7Z`),
      )
      c.fillStyle = "#101917"
      c.fillRect(i, 13 + Math.sin(i * 0.1) * 5, Math.min(5, 240 - i), 1)
      if (Math.sin(i * 1.7) > 0.94) {
        c.fillStyle = "#1b2b24"
        c.fill(new Path2D(`M${i} 29 q-10 10 -2 11 q-4 -8 5 -23Z`))
        c.fillStyle = "#394637"
      }
    }
  })
  grove("near", 1.09, 3, "#091211", 650)
}
