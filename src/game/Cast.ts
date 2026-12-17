import Phaser from "phaser"

type Brush = CanvasRenderingContext2D

export function paint(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (ctx: Brush) => void,
  scale = 1,
) {
  if (scene.textures.exists(key)) return
  const canvas = document.createElement("canvas")
  canvas.width = width * scale
  canvas.height = height * scale
  const ctx = canvas.getContext("2d")!
  ctx.scale(scale, scale)
  draw(ctx)
  scene.textures.addCanvas(key, canvas)
}

const ink = "#07090a"
function shape(c: Brush, d: string, color = ink) {
  c.fillStyle = color
  c.fill(new Path2D(d))
}

function limb(c: Brush, width: number, ...points: number[]) {
  c.strokeStyle = ink
  c.lineWidth = width
  c.lineCap = "round"
  c.lineJoin = "round"
  c.beginPath()
  for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  c.stroke()
}

const frames = 32
const boyCycles = {
  idle: 0,
  walk: 34,
  run: 68,
  jump: 0,
  fall: 0,
  crouch: 23,
  duck: 0,
}
type Pose = keyof typeof boyCycles

// One cycle is the distance between successive contacts of the same foot.
// Subtract ground travel exactly during stance. Carry the toe through a
// curved recovery with the same horizontal velocity at both transitions.
function step(phase: number, length: number, stance: number) {
  const p = phase % 1
  const swing = Math.max(0, (p - stance) / (1 - stance))
  const progress = swing * swing * (3 - 2 * swing)
  return {
    x: length * (stance / 2 - p + progress),
    lift: length ? Math.sin(Math.PI * swing) : 0,
    swing,
  }
}

function drawBoy(c: Brush, state: Pose, phase: number, impact = 0) {
  const t = phase * 2 * Math.PI
  const low = state === "crouch" || state === "duck"
  const run = state === "run"
  const airborne = state === "jump" || state === "fall"
  const pace = boyCycles[state]
  const stance = run ? 0.26 : 0.53
  const compression = Math.cos(2 * t - 2 * Math.PI * stance)
  const crouchAngle = 0.8
  const lowBob = low ? (pace ? 2.5 * Math.abs(Math.sin(t)) : Math.sin(t) * 1.5) : 0
  const rise =
    impact ||
    (low
      ? 0
      : pace
        ? run
          ? 6 + compression * 9
          : 4 + compression * 4
        : Math.sin(t) * 2)
  c.translate(40, 2)
  c.scale(0.175, 0.175)
  const hipY = low ? 232 - lowBob : 186 + rise
  for (const side of [-1, 1]) {
    const foot = step(phase + (side === 1 ? 0 : 0.5), pace / 0.175, stance)
    const hipX = side * (pace || airborne ? 2 : 14)
    const ankleX = airborne
      ? side * (state === "jump" ? 42 : -38)
      : pace
        ? foot.x - 5
        : side * 17 - 4
    const lift = airborne
      ? side === 1
        ? 36
        : 14
      : foot.lift * (low ? 13 : run ? 48 : 20) * (1.3 - 0.6 * foot.swing)
    const ankleY = 266 - lift
    // Forward-facing knee at the intersection of equal thigh and shin arcs.
    const dx = ankleX - hipX,
      dy = ankleY - hipY
    const d = Math.hypot(dx, dy)
    const bend =
      state === "idle" && !impact
        ? 0.045
        : Math.sqrt(Math.max(0, (low ? 34 : 42) ** 2 - (d * d) / 4)) /
          Math.max(1, d)
    const kneeX = hipX + dx * 0.5 + dy * bend
    const kneeY = hipY + dy * 0.5 - dx * bend
    limb(c, 11, hipX, hipY, kneeX, kneeY, ankleX, ankleY)
    limb(
      c,
      23,
      hipX,
      hipY,
      hipX * 0.35 + kneeX * 0.65,
      hipY * 0.35 + kneeY * 0.65,
    )
    c.save()
    c.translate(ankleX, ankleY)
    c.rotate(
      airborne
        ? 0.28
        : foot.lift * (1 - foot.swing * 1.35) * (run ? 1.45 : 0.7),
    )
    shape(c, "M-9 -10 H8 L8 0 Q23 1 22 9 L21 14 H-9Z")
    c.restore()
  }
  // A crouch folds at the hips and knees. Keep the artist's head and torso
  // proportions intact instead of compressing them vertically.
  if (low) {
    c.translate(0, hipY + 4)
    c.rotate(crouchAngle)
    c.translate(0, -196)
  } else c.translate(0, rise)
  const lean = low ? 0 : run ? 20 : pace ? 8 : 0
  c.translate(lean, 104)
  // Wind travels along the hem while the collar stays fixed.
  c.save()
  if (low) {
    // Cancel the torso lean at the collar so the cloak still falls behind
    // the crouched shoulders instead of rotating up like a wing.
    c.translate(8, 3)
    c.rotate(-crouchAngle + (pace ? 0.46 : 0.44) + Math.sin(t) * 0.035)
    c.translate(-8, -3)
  } else {
    c.rotate((run ? 0.35 : airborne ? 0.42 : pace ? 0.2 : 0) + Math.sin(t) * 0.05)
  }
  c.scale(low ? 0.88 : 0.98, 1)
  const flutter = Math.cos(t) * 8
  const cape =
    new Path2D(`M8 3 C-32 -11 -46 32 -94 39 S-144 ${36 + flutter} -179 ${65 + flutter}
    l13 -2 Q-186 71 -193 ${99 + flutter} L-177 83 L-163 83 L-140 73 L-155 87
    L-141 85 L-149 93 L-130 92 L-141 99 L-118 108 L-107 106 L-113 114
    L-91 109 L-94 126 L-72 120 L-67 142 Q-54 123 -40 117 L-17 88 Z
    M-127 101 q11 -14 17 -10 l-10 10Z M-84 114 l13 -12 -3 9Z M-166 75 l12 -6 -6 6Z`)
  c.clip(cape, "evenodd")
  c.fillStyle = "#200e16"
  c.fillRect(-210, -12, 240, 170)
  shape(
    c,
    "M-206 99 Q-148 55 -98 52 Q-69 49 -20 17 L15 12 V-12 H-210Z",
    "#502232",
  )
  shape(c, "M-167 125 Q-83 85 -34 39 L-89 126Z", "#351522")
  shape(c, "M-65 145 Q-67 115 -17 63 L-10 150Z", "#451b29")
  c.restore()

  c.translate(0, -104)
  if (!low) c.transform(1, 0, -lean / 104, 1, lean, 0)
  shape(
    c,
    "M-10 88 H10 L13 111 L23 119 L27 147 L22 146 L25 196 L-25 196 L-22 146 L-30 151 L-25 119 L-11 110Z",
  )
  for (const side of [-1, 1]) {
    const swing =
      side *
      (pace
        ? Math.cos(t - Math.PI * stance + Math.PI / 2) * (run ? 51 : 30)
        : airborne
          ? 32
          : 0)
    const elbow = (pace ? -6 : side * 26) - swing * 0.62
    const hand = (pace ? (run ? 19 : 6) : side * 30) - swing
    const height = 192 - (run ? 24 : 0) - Math.abs(swing) * 0.24
    limb(c, 11, pace ? side * 7 : side * 22, 133, elbow, 161, hand, height)
    limb(c, 13, hand, height, hand + 1, height + 8)
  }
  shape(
    c,
    "M-32 119 Q-22 92 -8 101 L9 108 L18 100 L23 115 L12 112 Q-9 129 -32 119",
    "#421b29",
  )
  shape(c, "M-21 110 L-4 108 L6 113 L-11 117Z", "#190e14")
  c.save()
  if (low) {
    // Let the boy look ahead while his torso stays folded under cover.
    c.translate(0, 104)
    c.rotate(-0.22)
    c.translate(0, -104)
  }
  c.translate(run ? 8 : 0, 0)
  shape(
    c,
    "M-45 54 Q-41 19 24 24 Q36 30 37 69 Q38 86 8 99 Q-5 102 -30 84 Q-43 76 -45 54",
  )
  shape(
    c,
    "M-46 64 Q-61 24 -28 10 Q-26 1 -18 5 Q-3 -3 20 3 Q28 6 32 19 Q56 12 62 22 Q63 29 31 44 Q3 33 -46 64Z",
    "#200f17",
  )
  shape(c, "M-23 44 Q-37 12 -17 6 Q-2 -2 19 4 Q26 6 30 19Z", "#48202d")
  shape(c, "M-28 48 Q18 18 51 18 Q61 18 62 23 Q35 17 -28 48", "#602c3b")
  c.shadowBlur = 3
  c.shadowColor = "#ffffffaa"
  c.fillStyle = "#fff"
  for (const x of [5, 29]) {
    c.beginPath()
    c.ellipse(x, x === 5 ? 64 : 60, 4.7, 5.3, -0.15, 0, Math.PI * 2)
    c.fill()
  }
  c.restore()
}

export function createBoy(scene: Phaser.Scene) {
  for (let i = 0; i < 16; i++) {
    paint(
      scene,
      "boy_push_" + i,
      80,
      56,
      (c) => {
        c.save()
        c.transform(1, 0, -0.09, 1, 4.59, 0)
        drawBoy(c, "walk", i / 16)
        c.restore()
        limb(c, 2.4, 44, 26, 47, 30, 51, 27, 51, 25)
      },
      2,
    )
  }
  for (let i = 0; i < 16; i++) {
    paint(
      scene,
      "boy_pull_" + i,
      80,
      56,
      (c) => {
        c.save()
        drawBoy(c, "crouch", i / 16)
        c.restore()
        // Both arms reach back toward the stone the boy is dragging.
        const tug = Math.sin((i / 16) * Math.PI * 2) * 1.1
        limb(c, 2.8, 35, 31, 27, 35, 20, 33 + tug)
        limb(c, 2.8, 35, 36, 26, 39, 19, 37 + tug)
      },
      2,
    )
  }
  for (let i = 0; i < 8; i++)
    paint(
      scene,
      "boy_land_" + i,
      80,
      56,
      (c) => drawBoy(c, "idle", 0, Math.sin((i * Math.PI) / 8) * 28),
      2,
    )
  for (const pose of Object.keys(boyCycles) as Pose[]) {
    const count = frames
    for (let i = 0; i < count; i++) {
      paint(
        scene,
        "boy_" + pose + "_" + i,
        80,
        56,
        (c) => drawBoy(c, pose, i / count),
        2,
      )
    }
  }
}

export class BoyMotion {
  private phase = 0
  private wasGrounded = true
  private landing = 0
  private facingLeft = false
  private lastX = 0
  update(
    sprite: Phaser.Physics.Arcade.Sprite,
    grounded: boolean,
    low: boolean,
    delta: number,
  ) {
    const { x, y } = sprite.body!.velocity
    const speed = Math.abs(x)
    if (
      grounded &&
      (!this.wasGrounded || (this.facingLeft !== sprite.flipX && speed > 40))
    )
      this.landing = 135
    this.facingLeft = sprite.flipX
    this.landing = Math.max(0, this.landing - delta)
    this.wasGrounded = grounded
    const pose: Pose = !grounded
      ? y < 0
        ? "jump"
        : "fall"
      : low
        ? speed > 1
          ? "crouch"
          : "duck"
        : speed > 160
          ? "run"
          : speed > 10
            ? "walk"
            : "idle"
    const length = boyCycles[pose]
    const travel = (sprite.x - this.lastX) * (sprite.flipX ? -1 : 1)
    this.lastX = sprite.x
    if (length) this.phase = (this.phase + travel / length + 1) % 1
    else {
      const wind = 1 + 0.32 * Math.sin(sprite.scene.time.now * 0.002)
      this.phase = (this.phase + (delta * wind) / (grounded ? 1600 : 730)) % 1
    }
    const index = Math.round(this.phase * frames) % frames
    if (this.landing > 0 && grounded && !low)
      sprite.setTexture(
        "boy_land_" + Math.floor(((135 - this.landing) / 135) * 8),
      )
    else sprite.setTexture("boy_" + pose + "_" + index)
  }
}

const dogCycles = { idle: 0, walk: 32, trot: 55, run: 88 }
type Gait = keyof typeof dogCycles

const gestures = ["sniff", "look", "wag", "bow"] as const
type Gesture = (typeof gestures)[number]

function shepherd(c: Brush, phase: number, gait: Gait | Gesture) {
  const running = gait === "run",
    idle = gait !== "walk" && gait !== "run" && gait !== "trot"
  const envelope = Math.min(1, phase * 5, (1 - phase) * 5)
  const bow = gait === "bow" ? envelope : 0
  const sniff = gait === "sniff" ? envelope : 0
  const glance = gait === "look" ? envelope : 0
  const wag = gait === "wag" || gait === "look" || gait === "bow" ? envelope : 0
  const t = phase * 2 * Math.PI
  const stance = running ? 0.22 : gait === "trot" ? 0.36 : 0.61
  const bob = idle
    ? 0.32 * Math.sin(t)
    : Math.cos(2 * t - 1.6) * (running ? 1.45 : gait === "trot" ? 0.88 : 0.42)
  const hip = 32 + (running ? Math.sin(t) * 2 : 0)
  const shoulder = 55 - (running ? Math.sin(t) * 1.5 : 0)
  const back = 20 + bob
  const neck =
    16 +
    bow * 11 +
    sniff * 5 +
    (running ? 3 : 0) +
    bob +
    (running ? Math.sin(t) * 1.4 : 0)
  // Hind pair, then fore pair. The walk is lateral sequence, the trot diagonal.
  const offsets = running
    ? [0.5, 0.64, 0, 0.14]
    : gait === "trot"
      ? [0, 0.5, 0.5, 0]
      : [0, 0.5, 0.75, 0.25]
  for (let i = 0; i < 4; i++) {
    const front = i >= 2
    const foot = step(phase + offsets[i], idle ? 0 : dogCycles[gait], stance)
    const lift = foot.lift * (running ? 8 : gait === "trot" ? 6 : 4)
    const x =
      (front ? 55 + bow * 12 : 28) +
      (idle ? (i % 2 ? 1 : -1) * (front ? 3 : 5) : foot.x)
    const y = 46 - lift
    if (front) {
      // Shoulder, elbow, carpus and the shorter metacarpal segment.
      const elbow = shoulder - 3 + (x - 55) * 0.34 + lift * 0.5
      const wrist = x + lift * 0.6 - 1
      const jointY = 32 + bow * 9 + bob - lift * 0.64
      shape(
        c,
        `M${shoulder - 5} ${neck + 5} L${elbow - 2} ${jointY} Q${elbow} ${jointY + 3} ${elbow + 2} ${jointY} L${shoulder + 5} ${neck + 7}Z`,
      )
      limb(c, 2.7, elbow, jointY, wrist, y - 4, x, y)
      limb(
        c,
        3.8,
        elbow,
        jointY,
        elbow * 0.7 + wrist * 0.3,
        jointY * 0.7 + (y - 4) * 0.3,
      )
    } else {
      // The broad thigh narrows toward the stifle, then angles back to the hock.
      const knee = hip + 3 + (x - 28) * 0.52 + lift * 0.42
      const kneeY = 32 + bob - lift * 0.64
      const hock = x - 2.6 - (x - 28) * 0.2
      shape(
        c,
        `M${hip - 6} ${back + 4} Q${hip - 7} ${back + 11} ${knee - 3} ${kneeY + 2} Q${knee + 4} ${kneeY + 4} ${hip + 6} ${back + 5}Z`,
      )
      limb(c, 4.6, hip, back + 6, knee, kneeY)
      limb(c, 3.4, knee, kneeY, hock, y - 7)
      limb(c, 2.6, hock, y - 7, x, y)
    }
    shape(c, `M${x - 1.4} ${y - 1} q5 -1 5 3 h-5Z`)
  }
  // A low feathered tail at rest, carried nearer the topline at speed.
  c.save()
  c.translate(hip - 4, back + 3)
  c.scale(idle ? 1 - 0.17 * wag : 0.86, 1)
  c.rotate(
    wag * (0.46 + 0.33 * Math.sin(t * 3)) +
      sniff * 0.26 +
      (idle ? -0.08 : running ? 0.53 : 0.23) +
      Math.sin(t - 0.8) * (idle ? 0.13 : 0.07),
  )
  shape(
    c,
    "M4 -3 Q-3 -4 -8 6 C-13 15 -18 19 -25 16 Q-22 21 -14 20 L-16 21 Q-9 20 -6 15 L-7 18 Q-2 15 0 9 L0 11 L5 3Z",
  )
  c.restore()
  // Sloped topline, deep brisket, tucked flank and neck ruff.
  shape(
    c,
    `M${hip - 6} ${back + 7} Q${hip - 7} ${back} ${hip + 2} ${back - 1}
    Q46 ${back - 2} ${shoulder} ${neck} L62 ${neck - 5 + sniff * 9}
    L67 ${neck + 2} L62 ${neck + 10} L63 ${neck + 9} Q59 ${neck + 18} ${shoulder - 3} ${neck + 16}
    C46 ${neck + 16} 44 ${back + 6} ${hip + 5} ${back + 9} L${hip} ${back + 12}Z`,
  )
  c.save()
  // Move the neck from the shoulders, keeping the paws planted.
  const headX = 62 + sniff * (6 + Math.sin(3 * t)) - glance * 8
  const headY = neck - 3 + sniff * (12 + Math.sin(4 * t))
  limb(c, 11, 54, neck + 6, headX, headY + 1)
  c.translate(headX, headY)
  // Keep the skull full-width as the muzzle passes through a front view.
  if (glance > 0.18 && glance < 0.82) {
    const turn = 1 - 2 * glance
    c.save()
    c.translate(4 * turn, 0)
    shape(c, "M-6 2 L-6 -11 L-2 -5 H2 L6 -11 L6 2 Q0 12 -6 2Z")
    c.restore()
    c.restore()
    return
  }
  if (glance >= 0.82) c.scale(-1, 1)
  c.rotate(sniff * 0.88 - glance * 0.17 - wag * 0.08)
  c.rotate(running ? 0.22 : idle ? Math.sin(t) * 0.04 : 0.08)
  shape(
    c,
    "M-9 5 L-7 1 L-8 2 L-2 -3 Q-3 -8 -2 -12 Q2 -10 3 -6 L5 -6 Q6 -10 10 -12 L10 -3 L12 0 L19 1 L18 4 L16 5 L17 5.5 L14 7 L8 7 L2 12 L3 10 L-3 15Z",
  )
  c.restore()
}

export class Dog extends Phaser.Physics.Arcade.Sprite {
  private activity: "follow" | "lead" | Gesture = "follow"
  private elapsed = 0
  private duration = 0
  private direction = 1
  private invited = false
  private nextLead = 1000
  private nextPause = 1500
  private nextGesture: Gesture = "sniff"

  private begin(activity: Dog["activity"], duration = 0) {
    this.activity = activity
    this.elapsed = 0
    this.duration = duration
    this.following = false
  }

  private phase = 0
  private following = false
  private lastX: number
  private restingSide = -1
  constructor(scene: Phaser.Scene, x: number) {
    for (const gait of [...(Object.keys(dogCycles) as Gait[]), ...gestures]) {
      for (let i = 0; i < frames; i++)
        paint(
          scene,
          "dog-" + gait + i,
          84,
          50,
          (c) => shepherd(c, i / frames, gait),
          2,
        )
    }
    super(scene, x, 457, "dog-idle0")
    this.lastX = x
    scene.add.existing(this)
    scene.physics.add.existing(this)
    this.setScale(0.5)
      .setSize(72, 52)
      .setOffset(48, 44)
      .setCollideWorldBounds(true)
  }

  lowerHead() {
    const source = this.texture.getSourceImage() as HTMLCanvasElement
    const key = "low-" + this.texture.key
    paint(
      this.scene,
      key,
      84,
      50,
      (c) => {
        // Compress the shoulder line while retaining the planted paw height.
        c.drawImage(source, 0, 0, 168, 62, 0, 12, 84, 19)
        c.drawImage(source, 0, 62, 168, 38, 0, 31, 84, 19)
      },
      2,
    )
    this.setTexture(key)
  }

  station(target: number, lookAt: number, delta: number, bow: boolean) {
    const dx = target - this.x
    if (this.activity !== "follow") this.begin("follow")
    if (Math.abs(dx) > 5) {
      this.move(Phaser.Math.Clamp(dx * 7, -320, 320), delta, Math.sign(dx))
    } else {
      this.move(0, delta, Math.sign(lookAt - this.x))
      if (bow) this.setTexture("dog-bow12")
    }
  }

  follow(boy: Phaser.Physics.Arcade.Sprite, delta: number) {
    const dx = boy.x - this.x
    const distance = Math.abs(dx)
    const velocity = boy.body!.velocity.x
    const moving = Math.abs(velocity) > 100
    const ahead = -dx * this.direction
    const limit = this.scene.physics.world.bounds.right
    const inviting = boy.body!.height < 35 && Math.abs(velocity) < 5
    if (
      inviting &&
      !this.invited &&
      distance > 45 &&
      distance < 105 &&
      this.y > 450
    ) {
      this.direction = Math.sign(dx)
      this.begin("bow", 1300)
      this.nextPause = 2000
    }
    this.invited = inviting
    this.elapsed += delta
    if (this.activity === "follow") {
      if (moving) this.nextLead -= delta
      if (Math.abs(velocity) < 10 && distance >= 58 && distance < 90)
        this.nextPause -= delta
      if (
        this.nextLead <= 0 &&
        moving &&
        distance < 120 &&
        (velocity > 0 ? limit - boy.x : boy.x) > 590
      ) {
        this.direction = Math.sign(velocity)
        this.begin("lead", 1750)
        this.nextLead = Phaser.Math.Between(3200, 5100)
      } else if (this.nextPause <= 0) {
        this.direction = Math.sign(dx) || 1
        this.begin(
          this.nextGesture,
          this.nextGesture === "sniff" ? Phaser.Math.Between(1450, 2100) : 1250,
        )
        this.nextGesture = this.nextGesture === "wag" ? "sniff" : "wag"
        this.nextPause = Phaser.Math.Between(1600, 3200)
      }
    }
    if (this.activity === "lead") {
      if (
        velocity * this.direction < -20 ||
        this.x < 45 ||
        this.x > limit - 45
      ) {
        this.begin("follow")
      } else if (ahead >= 158 || this.elapsed >= this.duration) {
        this.begin(ahead > 50 ? "look" : "follow", 620)
      } else {
        this.move(
          this.direction *
            Math.min(
              450,
              Math.max(0, velocity * this.direction) +
                Math.max(90, (180 - ahead) * 5),
            ),
          delta,
          this.direction,
        )
        return
      }
    }
    if (this.activity !== "follow") {
      const looking = this.activity === "look"
      if (
        this.elapsed >= this.duration ||
        distance > 185 ||
        (looking
          ? ahead < 38 || velocity * this.direction < -20
          : distance > 100 || distance < 45)
      ) {
        this.begin("follow")
      } else {
        this.setVelocityX(0)
        this.setFlipX(this.direction < 0)
        this.lastX = this.x
        this.setTexture(
          "dog-" +
            this.activity +
            Math.floor((frames * this.elapsed) / this.duration),
        )
        return
      }
    }
    if (distance > 90) this.following = true
    if (distance < 65) this.following = false
    if (distance > 32) this.restingSide = -Math.sign(dx)
    // If the boy stops on top of the dog, step aside toward available ground.
    let vx = this.following
      ? Math.sign(dx) * Math.min(350, (distance - 60) * 6)
      : 0
    if (distance < 58 && Math.abs(boy.body!.velocity.x) < 10) {
      if (boy.x < 100) this.restingSide = 1
      if (boy.x > this.scene.physics.world.bounds.right - 100)
        this.restingSide = -1
      vx = Phaser.Math.Clamp((dx + this.restingSide * 62) * 5, -99, 99)
    }
    this.move(vx, delta, distance > 22 ? Math.sign(dx) : 0)
  }

  private move(vx: number, delta: number, facing: number) {
    this.setVelocityX(vx)
    if (facing) this.setFlipX(facing < 0)
    const speed = Math.abs(vx)
    const stride = Math.abs(this.x - this.lastX)
    this.lastX = this.x
    const gait: Gait =
      speed > 215 ? "run" : speed > 110 ? "trot" : speed ? "walk" : "idle"
    if (!this.body!.blocked.down && this.y < 452 && this.y > 390) {
      this.setTexture("dog-run" + (this.body!.velocity.y < 0 ? 27 : 4))
      return
    }
    const advance =
      gait === "idle"
        ? delta / 1700
        : (Math.sign(vx) * (this.flipX ? -1 : 1) * stride) / dogCycles[gait]
    this.phase = (1 + this.phase + advance) % 1
    this.setTexture("dog-" + gait + (Math.round(this.phase * frames) % frames))
  }
}
