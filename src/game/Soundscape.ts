import Phaser from "phaser"

// Reuse Phaser's audio context and unlock handling. Each scene owns one bus.
export class Soundscape {
  private ctx?: AudioContext
  private bus?: GainNode
  private noise?: AudioBuffer
  private muted = false
  constructor(scene: Phaser.Scene) {
    const ctx = (scene.sound as Phaser.Sound.WebAudioSoundManager).context
    if (!ctx) return
    this.ctx = ctx
    const bus = (this.bus = ctx.createGain())
    this.muted = scene.registry.get("forestMuted") ?? false
    bus.gain.value = this.muted ? 0 : 0.5
    bus.connect((scene.sound as Phaser.Sound.WebAudioSoundManager).destination)
    const buffer = (this.noise = ctx.createBuffer(
      1,
      ctx.sampleRate * 4,
      ctx.sampleRate,
    ))
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    const breeze = this.voice(450, 290, 0.18, 0, true)
    const canopy = this.voice(2600, 3200, 0.035, 0, true)
    const toggle = () => {
      this.muted = !this.muted
      scene.registry.set("forestMuted", this.muted)
      bus.gain.setTargetAtTime(this.muted ? 0 : 0.5, ctx.currentTime, 0.04)
    }
    scene.input.keyboard?.on("keydown-M", toggle)
    scene.time.addEvent({
      delay: 620,
      loop: true,
      callback: () => {
        if (ctx.state !== "running") return
        this.voice(6350, 6200, 0.012, 0.12, false, true)
        if (Math.random() < 0.14) {
          this.voice(1720, 2590, 0.032, 0.17, false, true)
          this.voice(2200, 1440, 0.025, 0.27, false, true, 0.2)
        }
      },
    })
    scene.events.once("shutdown", () => {
      scene.input.keyboard?.off("keydown-M", toggle)
      breeze?.stop()
      canopy?.stop()
      bus.disconnect()
    })
  }
  private voice(
    from: number,
    to: number,
    volume: number,
    duration: number,
    loop = false,
    tone = false,
    delay = 0,
  ) {
    const ctx = this.ctx
    if (!ctx || !this.bus || (!loop && ctx.state !== "running")) return
    const start = ctx.currentTime + delay
    const gain = ctx.createGain()
    gain.connect(this.bus)
    const src = tone ? ctx.createOscillator() : ctx.createBufferSource()
    let pitch: AudioParam
    if ("buffer" in src) {
      src.buffer = this.noise!
      src.loop = loop
      const filter = ctx.createBiquadFilter()
      filter.type = "bandpass"
      filter.Q.value = 1.6
      pitch = filter.frequency
      src.connect(filter).connect(gain)
    } else {
      pitch = src.frequency
      src.connect(gain)
    }
    pitch.setValueAtTime(from, start)
    pitch.exponentialRampToValueAtTime(to, start + (duration || 4))
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(
      volume,
      start + (loop ? 1 : duration * 0.17),
    )
    src.start(start)
    if (!loop) {
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
      src.stop(start + duration + 0.01)
    }
    return src
  }
  step(wet: boolean, wood: boolean, dog: boolean) {
    const volume = dog ? 0.13 : 0.25
    this.voice(
      wet ? 2400 : wood ? 360 : 790,
      wet ? 520 : 140,
      volume,
      wet ? 0.34 : 0.17,
    )
    if (wet) this.voice(420, 930, 0.027, 0.1, false, true)
    if (wood) this.voice(147, 92, 0.044, 0.11, false, true)
  }
  warning() {
    this.voice(920, 135, 0.31, 0.52)
    this.voice(175, 76, 0.08, 0.56, false, true)
  }
  slide() {
    this.voice(320, 125, 0.31, 0.36)
  }
  release() {
    this.voice(210, 70, 0.46, 1.35)
    this.voice(112, 60, 0.082, 0.55, false, true)
    this.voice(485, 370, 0.16, 0.3, false, false, 1)
  }
  rustle() {
    this.voice(3600, 1100, 0.065, 0.37)
  }
  pant() {
    this.voice(1150, 600, 0.08, 0.23)
  }
  whine() {
    this.voice(430, 610, 0.019, 0.29, false, true)
  }
}
