import Phaser from "phaser"

type Actor = Phaser.Physics.Arcade.Sprite

export type PushableOptions = {
  /**
   * Push speed in px/s. Keep it below the crouch speed (65 px/s) so a
   * crouching actor stays in contact while pushing.
   */
  speed?: number
  onMove?: (
    actor: Actor,
    moved: number,
    delta: number,
    pulling: boolean,
  ) => void
}

/** How far the actor may sink into the element before contact is lost. */
const contactDepth = 2
/** How far the element may drift from the actor while still in contact. */
const contactReach = 3
/** Upper bound on the drag speed a pull may inherit from the actor's step. */
const pullLimit = 120

/**
 * An element the player can shove or drag. It has a solid static body, moves
 * only while an actor is in contact with its side, and stops flush when it
 * meets any other solid body or the world edge. Nothing clamps it to a hidden
 * range.
 */
export class Pushable {
  readonly image: Phaser.Physics.Arcade.Image
  private readonly world: Phaser.Physics.Arcade.World
  private readonly speed: number
  private readonly onMove?: PushableOptions["onMove"]
  private readonly lastX = new WeakMap<Actor, number>()

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    texture: string,
    options: PushableOptions = {},
  ) {
    this.image = scene.physics.add.staticImage(x, y, texture)
    this.world = scene.physics.world
    this.speed = options.speed ?? 60
    this.onMove = options.onMove
  }

  get body(): Phaser.Physics.Arcade.StaticBody {
    return this.image.body as Phaser.Physics.Arcade.StaticBody
  }

  /**
   * Moves the element in `direction` (-1 left, 1 right) and returns the
   * distance moved. Without `grip` the actor must be walking into the matching
   * side. With `grip` the actor may also walk away from the element to pull it
   * along, keeping the same side contact.
   */
  push(actor: Actor, direction: number, delta: number, grip = false): number {
    const previousX = this.lastX.get(actor)
    this.lastX.set(actor, actor.x)
    if (!direction) return 0
    const side = this.sideOf(actor)
    if (side === 0) return 0

    const pulling = direction === side
    if (pulling && !grip) return 0

    const step = actor.x - (previousX ?? actor.x)
    const frame = Math.min(delta, 34) / 1000
    const distance = pulling
      ? // Drag at the pace the actor actually moved away so the gap holds.
        Math.min(
          Math.abs(step) > 8 ? 0 : Math.max(0, step * direction),
          pullLimit * frame,
        )
      : this.speed * frame
    if (distance <= 0) {
      // Keep the grip pose steady on frames where the actor has not stepped.
      if (pulling) this.onMove?.(actor, 0, delta, true)
      return 0
    }
    const moved = direction * Math.min(distance, this.room(direction))
    if (moved === 0) {
      if (pulling) this.onMove?.(actor, 0, delta, true)
      return 0
    }

    this.image.x += moved
    this.image.refreshBody()
    this.onMove?.(actor, moved, delta, pulling)
    return moved
  }

  /** Keeps the static body in sync after a tween moves the image. */
  refresh() {
    this.image.refreshBody()
  }

  disable() {
    this.image.disableBody(true, true)
  }

  /** Returns -1 when the actor stands left of the element, 1 when right. */
  private sideOf(actor: Actor): number {
    const actorBody = actor.body as Phaser.Physics.Arcade.Body | null
    if (!actor.active || !actorBody?.enable) return 0

    const box = this.body
    const overlapsY =
      actorBody.bottom > box.top + 1 && actorBody.top < box.bottom - 1
    if (!overlapsY) return 0

    const gapLeft = box.left - actorBody.right
    if (gapLeft >= -contactDepth && gapLeft <= contactReach) return -1

    const gapRight = actorBody.left - box.right
    if (gapRight >= -contactDepth && gapRight <= contactReach) return 1

    return 0
  }

  /** Free space ahead before another solid body or the world edge is reached. */
  private room(direction: number): number {
    const box = this.body
    const top = box.top + 1
    const bottom = box.bottom - 1
    const bounds = this.world.bounds
    let room = direction > 0 ? bounds.right - box.right : box.left - bounds.left

    for (const other of this.world.staticBodies) {
      if (other === box || !other.enable) continue
      if (other.top >= bottom || other.bottom <= top) continue

      if (direction > 0) {
        if (other.right <= box.left) continue
        room = Math.min(room, other.left - box.right)
      } else {
        if (other.left >= box.right) continue
        room = Math.min(room, box.left - other.right)
      }
    }

    return Math.max(0, room)
  }
}
