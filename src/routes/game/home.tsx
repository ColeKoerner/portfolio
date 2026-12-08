import { createFileRoute } from '@tanstack/react-router'
import { Shield, Swords, Trophy } from 'lucide-react'
import * as THREE from 'three'
import { useEffect, useRef, useState } from 'react'

export const Route = createFileRoute('/game/home')({
  component: GameHomePage,
})

const STARTING_HEALTH = 100
const ATTACK_DAMAGE = 16
const ATTACK_DURATION = 0.68

type HudState = {
  playerHealth: number
  opponentHealth: number
  message: string
}

type OutfitId = 'dojo' | 'ronin' | 'cyber' | 'knight'

type Outfit = {
  id: OutfitId
  name: string
  description: string
  body: number
  accent: number
  blade: number
  skin: number
}

const OUTFITS: Outfit[] = [
  {
    id: 'dojo',
    name: 'Neon Dojo',
    description: 'Classic training gear',
    body: 0x54f3df,
    accent: 0xaafcf4,
    blade: 0xaafcf4,
    skin: 0xf0c7a5,
  },
  {
    id: 'ronin',
    name: 'Crimson Ronin',
    description: 'A wide-brimmed wandering swordsman',
    body: 0xe94c63,
    accent: 0xf2bd68,
    blade: 0xffd68c,
    skin: 0xb98265,
  },
  {
    id: 'cyber',
    name: 'Cyber Guard',
    description: 'Armored street-tech with a neon visor',
    body: 0x885cff,
    accent: 0x45f7e3,
    blade: 0xb9a1ff,
    skin: 0x9f684d,
  },
  {
    id: 'knight',
    name: 'Star Knight',
    description: 'Polished armor with a crested helm',
    body: 0x8ca4be,
    accent: 0xffd166,
    blade: 0xffe6a3,
    skin: 0xe1ad86,
  },
]

type FighterModel = {
  group: THREE.Group
  head: THREE.Mesh
  neck: THREE.Mesh
  leftHand: THREE.Mesh
  rightHand: THREE.Mesh
  torso: THREE.Mesh
  leftUpperArm: THREE.Mesh
  leftForearm: THREE.Mesh
  rightUpperArm: THREE.Mesh
  rightForearm: THREE.Mesh
  leftThigh: THREE.Mesh
  leftShin: THREE.Mesh
  rightThigh: THREE.Mesh
  rightShin: THREE.Mesh
  leftFoot: THREE.Mesh
  rightFoot: THREE.Mesh
  joints: {
    leftShoulder: THREE.Mesh
    rightShoulder: THREE.Mesh
    leftElbow: THREE.Mesh
    rightElbow: THREE.Mesh
    leftHip: THREE.Mesh
    rightHip: THREE.Mesh
    leftKnee: THREE.Mesh
    rightKnee: THREE.Mesh
  }
  sword: THREE.Mesh
  swordTrail: THREE.Line<THREE.BufferGeometry, THREE.LineBasicMaterial>
  slashTrail: THREE.Mesh<
    THREE.BufferGeometry,
    THREE.MeshBasicMaterial
  >
  faceDetails: THREE.Mesh[]
  skinMaterials: THREE.MeshStandardMaterial[]
  skinTextures: THREE.Texture[]
  bodyMaterials: THREE.MeshStandardMaterial[]
  outfitPieces: THREE.Mesh[]
  trailSamples: Array<{ point: THREE.Vector3; time: number }>
  appliedOutfit: OutfitId | null
}

type CombatState = {
  playing: boolean
  playerHealth: number
  opponentHealth: number
  playerX: number
  playerZ: number
  opponentX: number
  opponentZ: number
  playerAttackStart: number | null
  playerAttackHit: boolean
  opponentAttackStart: number | null
  opponentAttackHit: boolean
  nextOpponentAttack: number
}

export function applyDamage(
  currentHealth: number,
  damage: number,
  isBlocking: boolean,
) {
  const reducedDamage = isBlocking ? Math.ceil(damage * 0.2) : damage
  return Math.max(0, currentHealth - reducedDamage)
}

function createSegment(
  parent: THREE.Group,
  radius: number,
  color: number,
) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, 1, 8),
    new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.18,
      metalness: 0.2,
      roughness: 0.38,
    }),
  )
  parent.add(mesh)
  return mesh
}

function placeSegment(
  segment: THREE.Mesh,
  from: THREE.Vector3,
  to: THREE.Vector3,
) {
  const direction = new THREE.Vector3().subVectors(to, from)
  segment.position.copy(from).add(to).multiplyScalar(0.5)
  segment.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.clone().normalize(),
  )
  segment.scale.set(1, direction.length(), 1)
}

function createJoint(
  parent: THREE.Group,
  radius: number,
  color: number,
) {
  const joint = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 12, 10),
    new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.2,
      metalness: 0.18,
      roughness: 0.34,
    }),
  )
  parent.add(joint)
  return joint
}

function createSkinTextures() {
  const diffuseCanvas = document.createElement('canvas')
  diffuseCanvas.width = 128
  diffuseCanvas.height = 128
  const diffuseContext = diffuseCanvas.getContext('2d')
  if (!diffuseContext) {
    throw new Error('Unable to create the fighter skin texture.')
  }
  diffuseContext.fillStyle = '#fff5e9'
  diffuseContext.fillRect(0, 0, 128, 128)

  const diffuseGradient = diffuseContext.createLinearGradient(0, 0, 128, 128)
  diffuseGradient.addColorStop(0, 'rgba(255,255,255,0.2)')
  diffuseGradient.addColorStop(0.52, 'rgba(255,224,202,0.03)')
  diffuseGradient.addColorStop(1, 'rgba(178,103,71,0.16)')
  diffuseContext.fillStyle = diffuseGradient
  diffuseContext.fillRect(0, 0, 128, 128)

  const bumpCanvas = document.createElement('canvas')
  bumpCanvas.width = 128
  bumpCanvas.height = 128
  const bumpContext = bumpCanvas.getContext('2d')
  if (!bumpContext) {
    throw new Error('Unable to create the fighter skin detail texture.')
  }
  bumpContext.fillStyle = '#808080'
  bumpContext.fillRect(0, 0, 128, 128)

  let seed = 41
  for (let index = 0; index < 280; index += 1) {
    seed = (seed * 16807) % 2147483647
    const x = (seed % 128) + 0.5
    seed = (seed * 16807) % 2147483647
    const y = (seed % 128) + 0.5
    const radius = 0.25 + (seed % 4) * 0.12
    const tone = seed % 2 === 0 ? 116 : 148
    bumpContext.fillStyle = `rgba(${tone},${tone},${tone},0.38)`
    bumpContext.beginPath()
    bumpContext.arc(x, y, radius, 0, Math.PI * 2)
    bumpContext.fill()
  }

  const diffuseTexture = new THREE.CanvasTexture(diffuseCanvas)
  diffuseTexture.colorSpace = THREE.SRGBColorSpace
  diffuseTexture.wrapS = THREE.RepeatWrapping
  diffuseTexture.wrapT = THREE.RepeatWrapping
  diffuseTexture.anisotropy = 4
  const bumpTexture = new THREE.CanvasTexture(bumpCanvas)
  bumpTexture.wrapS = THREE.RepeatWrapping
  bumpTexture.wrapT = THREE.RepeatWrapping
  bumpTexture.anisotropy = 4
  return { diffuseTexture, bumpTexture }
}

function createFighterModel(
  color: number,
  swordColor: number,
): FighterModel {
  const group = new THREE.Group()
  const skinTextures = createSkinTextures()
  const skinMaterial = new THREE.MeshStandardMaterial({
    color: 0xf0c7a5,
    map: skinTextures.diffuseTexture,
    bumpMap: skinTextures.bumpTexture,
    bumpScale: 0.012,
    roughness: 0.76,
    metalness: 0,
  })
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.12,
    metalness: 0.15,
    roughness: 0.58,
  })
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.175, 20, 16),
    skinMaterial,
  )
  head.position.set(0, 1.76, 0)
  group.add(head)

  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.19, 0.39, 6, 14),
    bodyMaterial,
  )
  torso.position.set(0, 1.23, 0)
  torso.scale.set(1, 1, 0.8)
  group.add(torso)
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.075, 0.16, 12),
    skinMaterial,
  )
  neck.position.set(0, 1.5, 0)
  group.add(neck)

  const leftUpperArm = createSegment(group, 0.085, color)
  const leftForearm = createSegment(group, 0.07, color)
  const rightUpperArm = createSegment(group, 0.085, color)
  const rightForearm = createSegment(group, 0.07, color)
  const leftThigh = createSegment(group, 0.105, color)
  const leftShin = createSegment(group, 0.078, color)
  const rightThigh = createSegment(group, 0.105, color)
  const rightShin = createSegment(group, 0.078, color)
  const leftFoot = createSegment(group, 0.075, color)
  const rightFoot = createSegment(group, 0.075, color)
  const leftHand = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 12, 10),
    skinMaterial,
  )
  const rightHand = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 12, 10),
    skinMaterial,
  )
  group.add(leftHand, rightHand)

  const joints = {
    leftShoulder: createJoint(group, 0.105, color),
    rightShoulder: createJoint(group, 0.105, color),
    leftElbow: createJoint(group, 0.075, color),
    rightElbow: createJoint(group, 0.075, color),
    leftHip: createJoint(group, 0.11, color),
    rightHip: createJoint(group, 0.11, color),
    leftKnee: createJoint(group, 0.083, color),
    rightKnee: createJoint(group, 0.083, color),
  }

  const faceDetailMaterial = new THREE.MeshStandardMaterial({
    color: '#101323',
    roughness: 0.45,
  })
  const faceDetails = [-1, 1].map((side) => {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.021, 8, 8),
      faceDetailMaterial,
    )
    eye.position.set(side * 0.061, 1.78, 0.159)
    group.add(eye)
    return eye
  })
  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 10, 8),
    skinMaterial,
  )
  nose.scale.set(0.8, 0.85, 0.7)
  nose.position.set(0, 1.74, 0.171)
  group.add(nose)

  const sword = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.008, 0.9, 8),
    new THREE.MeshStandardMaterial({
      color: swordColor,
      emissive: swordColor,
      emissiveIntensity: 1.15,
      metalness: 0.65,
      roughness: 0.2,
    }),
  )
  group.add(sword)

  const trailGeometry = new THREE.BufferGeometry()
  trailGeometry.setAttribute(
    'position',
    new THREE.BufferAttribute(new Float32Array(24 * 3), 3),
  )
  trailGeometry.setDrawRange(0, 0)
  const swordTrail = new THREE.Line(
    trailGeometry,
    new THREE.LineBasicMaterial({
      color: swordColor,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  )
  swordTrail.renderOrder = 2
  swordTrail.visible = false
  group.add(swordTrail)

  const slashTrailGeometry = new THREE.BufferGeometry()
  slashTrailGeometry.setAttribute(
    'position',
    new THREE.BufferAttribute(new Float32Array(24 * 2 * 3), 3),
  )
  const slashTrailIndices: number[] = []
  for (let index = 0; index < 23; index += 1) {
    const start = index * 2
    slashTrailIndices.push(
      start,
      start + 1,
      start + 2,
      start + 1,
      start + 3,
      start + 2,
    )
  }
  slashTrailGeometry.setIndex(slashTrailIndices)
  slashTrailGeometry.setDrawRange(0, 0)
  const slashTrail = new THREE.Mesh(
    slashTrailGeometry,
    new THREE.MeshBasicMaterial({
      color: swordColor,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  )
  slashTrail.renderOrder = 1
  slashTrail.visible = false
  group.add(slashTrail)

  return {
    group,
    head,
    neck,
    leftHand,
    rightHand,
    torso,
    leftUpperArm,
    leftForearm,
    rightUpperArm,
    rightForearm,
    leftThigh,
    leftShin,
    rightThigh,
    rightShin,
    leftFoot,
    rightFoot,
    joints,
    sword,
    swordTrail,
    slashTrail,
    faceDetails,
    skinMaterials: [skinMaterial],
    skinTextures: [skinTextures.diffuseTexture, skinTextures.bumpTexture],
    bodyMaterials: [
      torso.material as THREE.MeshStandardMaterial,
      leftUpperArm.material as THREE.MeshStandardMaterial,
      leftForearm.material as THREE.MeshStandardMaterial,
      rightUpperArm.material as THREE.MeshStandardMaterial,
      rightForearm.material as THREE.MeshStandardMaterial,
      leftThigh.material as THREE.MeshStandardMaterial,
      leftShin.material as THREE.MeshStandardMaterial,
      rightThigh.material as THREE.MeshStandardMaterial,
      rightShin.material as THREE.MeshStandardMaterial,
      leftFoot.material as THREE.MeshStandardMaterial,
      rightFoot.material as THREE.MeshStandardMaterial,
      ...Object.values(joints).map(
        (joint) => joint.material as THREE.MeshStandardMaterial,
      ),
    ],
    outfitPieces: [],
    trailSamples: [],
    appliedOutfit: null,
  }
}

function addOutfitPiece(
  fighter: FighterModel,
  geometry: THREE.BufferGeometry,
  material: THREE.MeshStandardMaterial,
  position: THREE.Vector3,
  scale: THREE.Vector3,
  rotation?: THREE.Euler,
) {
  const piece = new THREE.Mesh(geometry, material)
  piece.position.copy(position)
  piece.scale.copy(scale)
  if (rotation) piece.rotation.copy(rotation)
  fighter.group.add(piece)
  fighter.outfitPieces.push(piece)
}

function applyOutfit(fighter: FighterModel, outfit: Outfit) {
  fighter.outfitPieces.forEach((piece) => {
    fighter.group.remove(piece)
    piece.geometry.dispose()
    const material = piece.material
    if (Array.isArray(material)) {
      material.forEach((part) => part.dispose())
    } else {
      material.dispose()
    }
  })
  fighter.outfitPieces = []

  fighter.bodyMaterials.forEach((material) => {
    material.color.setHex(outfit.body)
    material.emissive.setHex(outfit.body)
  })
  fighter.skinMaterials.forEach((material) => material.color.setHex(outfit.skin))

  const armorMaterial = new THREE.MeshStandardMaterial({
    color: outfit.accent,
    emissive: outfit.accent,
    emissiveIntensity: 0.22,
    metalness: 0.48,
    roughness: 0.34,
  })
  const trimMaterial = new THREE.MeshStandardMaterial({
    color: outfit.accent,
    emissive: outfit.accent,
    emissiveIntensity: 0.6,
    metalness: 0.38,
    roughness: 0.28,
  })

  if (outfit.id === 'dojo') {
    addOutfitPiece(
      fighter,
      new THREE.BoxGeometry(0.35, 0.055, 0.14),
      trimMaterial,
      new THREE.Vector3(0, 1.12, 0.015),
      new THREE.Vector3(1, 1, 1),
    )
    addOutfitPiece(
      fighter,
      new THREE.TorusGeometry(0.19, 0.025, 6, 20),
      trimMaterial.clone(),
      new THREE.Vector3(0, 1.79, 0),
      new THREE.Vector3(1, 0.24, 1),
    )
  } else if (outfit.id === 'ronin') {
    addOutfitPiece(
      fighter,
      new THREE.CylinderGeometry(0.32, 0.3, 0.045, 16),
      armorMaterial,
      new THREE.Vector3(0, 1.91, 0),
      new THREE.Vector3(1, 1, 0.8),
    )
    addOutfitPiece(
      fighter,
      new THREE.ConeGeometry(0.245, 0.2, 12),
      armorMaterial.clone(),
      new THREE.Vector3(0, 2.005, 0),
      new THREE.Vector3(1, 0.8, 0.8),
    )
    addOutfitPiece(
      fighter,
      new THREE.BoxGeometry(0.31, 0.065, 0.14),
      trimMaterial,
      new THREE.Vector3(0, 1.1, 0.018),
      new THREE.Vector3(1, 1, 1),
      new THREE.Euler(0, 0, -0.22),
    )
  } else if (outfit.id === 'cyber') {
    addOutfitPiece(
      fighter,
      new THREE.BoxGeometry(0.34, 0.13, 0.17),
      armorMaterial,
      new THREE.Vector3(0, 1.34, 0.015),
      new THREE.Vector3(1, 1, 1),
    )
    addOutfitPiece(
      fighter,
      new THREE.BoxGeometry(0.32, 0.07, 0.11),
      trimMaterial,
      new THREE.Vector3(0, 1.79, 0.15),
      new THREE.Vector3(1, 0.55, 0.3),
    )
    addOutfitPiece(
      fighter,
      new THREE.SphereGeometry(0.105, 10, 8),
      armorMaterial.clone(),
      new THREE.Vector3(-0.2, 1.42, 0),
      new THREE.Vector3(1.35, 0.8, 1),
    )
  } else {
    addOutfitPiece(
      fighter,
      new THREE.SphereGeometry(0.23, 12, 10),
      armorMaterial,
      new THREE.Vector3(0, 1.77, 0),
      new THREE.Vector3(1, 0.88, 0.92),
    )
    addOutfitPiece(
      fighter,
      new THREE.BoxGeometry(0.24, 0.045, 0.12),
      trimMaterial,
      new THREE.Vector3(0, 1.78, 0.19),
      new THREE.Vector3(1, 1, 0.45),
    )
    addOutfitPiece(
      fighter,
      new THREE.SphereGeometry(0.11, 10, 8),
      armorMaterial.clone(),
      new THREE.Vector3(0, 1.3, 0),
      new THREE.Vector3(1.6, 1, 0.8),
    )
    addOutfitPiece(
      fighter,
      new THREE.ConeGeometry(0.07, 0.28, 8),
      trimMaterial.clone(),
      new THREE.Vector3(0, 2.08, 0),
      new THREE.Vector3(0.65, 1, 0.65),
    )
  }

  const bladeMaterial = fighter.sword.material as THREE.MeshStandardMaterial
  bladeMaterial.color.setHex(outfit.blade)
  bladeMaterial.emissive.setHex(outfit.blade)
  fighter.swordTrail.material.color.setHex(outfit.blade)
  fighter.slashTrail.material.color.setHex(outfit.blade)
  fighter.appliedOutfit = outfit.id
}

function getOutfit(id: OutfitId) {
  const outfit = OUTFITS.find((candidate) => candidate.id === id)
  if (!outfit) {
    throw new Error(`Unknown fighter outfit: ${id}`)
  }
  return outfit
}

function poseFighter(
  fighter: FighterModel,
  time: number,
  attackStart: number | null,
  isMoving: boolean,
  isBlocking = false,
) {
  const stride = isMoving ? Math.sin(time * 11) * 0.22 : 0
  const attackProgress =
    attackStart === null || isBlocking
      ? -1
      : Math.min(1, Math.max(0, (time - attackStart) / ATTACK_DURATION))
  const attacking = attackProgress >= 0
  const windup = attacking
    ? 1 - THREE.MathUtils.smoothstep(attackProgress, 0, 0.24)
    : 0
  const slash = attacking
    ? THREE.MathUtils.smoothstep(attackProgress, 0.2, 0.67)
    : 0
  const recovery = attacking
    ? THREE.MathUtils.smoothstep(attackProgress, 0.68, 1)
    : 0
  const followThrough = slash * (1 - recovery)
  const handX = THREE.MathUtils.lerp(
    0.34 - windup * 0.22 + slash * 0.5,
    0.34,
    recovery,
  )
  const handY = THREE.MathUtils.lerp(
    1.1 + windup * 0.2 + slash * 0.14,
    1.1,
    recovery,
  )

  const leftShoulder = new THREE.Vector3(-0.17, 1.43, 0)
  const rightShoulder = new THREE.Vector3(0.17, 1.43, 0)
  const leftHand = new THREE.Vector3(-0.36 + stride * 0.25, 1.02 + stride * 0.2, 0)
  const rightHand = new THREE.Vector3(
    isBlocking ? 0.3 : handX,
    isBlocking ? 1.17 : handY,
    0,
  )
  const leftElbow = new THREE.Vector3(
    THREE.MathUtils.lerp(leftShoulder.x, leftHand.x, 0.52) - 0.035,
    THREE.MathUtils.lerp(leftShoulder.y, leftHand.y, 0.52) + 0.055,
    0,
  )
  const rightElbow = new THREE.Vector3(
    THREE.MathUtils.lerp(rightShoulder.x, rightHand.x, 0.52) + 0.045,
    THREE.MathUtils.lerp(rightShoulder.y, rightHand.y, 0.52) + 0.07,
    0,
  )

  fighter.torso.rotation.z = -followThrough * 0.11
  fighter.head.position.x = -followThrough * 0.035
  fighter.faceDetails.forEach((detail, index) => {
    detail.position.x = (index === 0 ? -0.061 : 0.061) - followThrough * 0.035
  })

  placeSegment(fighter.leftUpperArm, leftShoulder, leftElbow)
  placeSegment(fighter.leftForearm, leftElbow, leftHand)
  placeSegment(fighter.rightUpperArm, rightShoulder, rightElbow)
  placeSegment(fighter.rightForearm, rightElbow, rightHand)
  fighter.leftHand.position.copy(leftHand)
  fighter.rightHand.position.copy(rightHand)
  fighter.joints.leftShoulder.position.copy(leftShoulder)
  fighter.joints.rightShoulder.position.copy(rightShoulder)
  fighter.joints.leftElbow.position.copy(leftElbow)
  fighter.joints.rightElbow.position.copy(rightElbow)

  const leftHip = new THREE.Vector3(-0.105, 0.94, 0)
  const rightHip = new THREE.Vector3(0.105, 0.94, 0)
  const leftFoot = new THREE.Vector3(-0.2 + stride - followThrough * 0.12, 0.11, 0)
  const rightFoot = new THREE.Vector3(0.2 - stride + followThrough * 0.2, 0.11, 0)
  const leftKnee = new THREE.Vector3(
    THREE.MathUtils.lerp(leftHip.x, leftFoot.x, 0.52) - 0.025,
    0.53 + Math.abs(stride) * 0.05,
    0,
  )
  const rightKnee = new THREE.Vector3(
    THREE.MathUtils.lerp(rightHip.x, rightFoot.x, 0.52) + 0.025,
    0.53 + Math.abs(stride) * 0.05,
    0,
  )

  placeSegment(fighter.leftThigh, leftHip, leftKnee)
  placeSegment(fighter.leftShin, leftKnee, leftFoot)
  placeSegment(fighter.rightThigh, rightHip, rightKnee)
  placeSegment(fighter.rightShin, rightKnee, rightFoot)
  placeSegment(
    fighter.leftFoot,
    leftFoot,
    new THREE.Vector3(leftFoot.x + 0.2, leftFoot.y - 0.015, 0.025),
  )
  placeSegment(
    fighter.rightFoot,
    rightFoot,
    new THREE.Vector3(rightFoot.x + 0.2, rightFoot.y - 0.015, 0.025),
  )
  fighter.joints.leftHip.position.copy(leftHip)
  fighter.joints.rightHip.position.copy(rightHip)
  fighter.joints.leftKnee.position.copy(leftKnee)
  fighter.joints.rightKnee.position.copy(rightKnee)

  const grip = new THREE.Vector3(
    isBlocking ? 0.3 : handX,
    isBlocking ? 1.17 : handY,
    0,
  )
  const neutralAngle = 0.85
  const windupAngle = 2.7
  const slashAngle = THREE.MathUtils.lerp(windupAngle, -0.88, slash)
  const swingAngle = THREE.MathUtils.lerp(
    slashAngle,
    neutralAngle,
    recovery,
  )
  const swordAngle = isBlocking ? 2.18 : attacking ? swingAngle : neutralAngle
  const swordLength = 0.94
  const swordTip = new THREE.Vector3(
    grip.x + Math.cos(swordAngle) * swordLength,
    grip.y + Math.sin(swordAngle) * swordLength,
    0,
  )
  placeSegment(fighter.sword, grip, swordTip)

  if (attacking && attackProgress >= 0.2 && attackProgress <= 0.82) {
    const previousSample = fighter.trailSamples.at(-1)
    if (
      !previousSample ||
      previousSample.point.distanceToSquared(swordTip) > 0.0009
    ) {
      fighter.trailSamples.push({ point: swordTip.clone(), time })
    }
  }
  fighter.trailSamples = fighter.trailSamples.filter(
    (sample) => time - sample.time < 0.34,
  )
  if (fighter.trailSamples.length > 24) {
    fighter.trailSamples.splice(0, fighter.trailSamples.length - 24)
  }
  const trailPositions = fighter.swordTrail.geometry.getAttribute(
    'position',
  ) as THREE.BufferAttribute
  fighter.trailSamples.forEach((sample, index) => {
    trailPositions.setXYZ(index, sample.point.x, sample.point.y, sample.point.z)
  })
  trailPositions.needsUpdate = true
  fighter.swordTrail.geometry.setDrawRange(0, fighter.trailSamples.length)
  fighter.swordTrail.material.opacity = Math.max(
    0,
    1 - (time - (fighter.trailSamples[0]?.time ?? time)) / 0.4,
  )
  fighter.swordTrail.visible = fighter.trailSamples.length > 1

  const trailVertices = fighter.slashTrail.geometry.getAttribute(
    'position',
  ) as THREE.BufferAttribute
  fighter.trailSamples.forEach((sample, index) => {
    const previous =
      fighter.trailSamples[Math.max(0, index - 1)]?.point ?? sample.point
    const next =
      fighter.trailSamples[
        Math.min(fighter.trailSamples.length - 1, index + 1)
      ]?.point ?? sample.point
    const tangent = new THREE.Vector2(next.x - previous.x, next.y - previous.y)
    if (tangent.lengthSq() === 0) tangent.set(1, 0)
    tangent.normalize()
    const halfWidth = 0.06
    const offsetX = -tangent.y * halfWidth
    const offsetY = tangent.x * halfWidth
    trailVertices.setXYZ(
      index * 2,
      sample.point.x + offsetX,
      sample.point.y + offsetY,
      sample.point.z,
    )
    trailVertices.setXYZ(
      index * 2 + 1,
      sample.point.x - offsetX,
      sample.point.y - offsetY,
      sample.point.z,
    )
  })
  trailVertices.needsUpdate = true
  fighter.slashTrail.geometry.setDrawRange(
    0,
    Math.max(0, fighter.trailSamples.length - 1) * 6,
  )
  fighter.slashTrail.material.opacity = Math.max(
    0,
    0.62 -
      (time - (fighter.trailSamples[0]?.time ?? time)) * 1.5,
  )
  fighter.slashTrail.visible = fighter.trailSamples.length > 1
}

function makeArena() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#070a16')
  scene.fog = new THREE.Fog('#070a16', 12, 28)

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60)
  camera.position.set(0, 5.2, 11.5)
  camera.lookAt(0, 1.05, 0)

  scene.add(new THREE.HemisphereLight('#a9c5ff', '#111220', 2.2))
  const keyLight = new THREE.DirectionalLight('#ffffff', 2.4)
  keyLight.position.set(-3, 8, 5)
  scene.add(keyLight)

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.MeshStandardMaterial({
      color: '#101323',
      metalness: 0.28,
      roughness: 0.62,
    }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -0.035
  scene.add(floor)

  const grid = new THREE.GridHelper(40, 40, '#26315b', '#151b32')
  grid.position.y = -0.02
  scene.add(grid)

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(3.9, 4, 96),
    new THREE.MeshBasicMaterial({
      color: '#5667ff',
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    }),
  )
  ring.rotation.x = -Math.PI / 2
  ring.position.y = 0.01
  scene.add(ring)

  const innerRing = new THREE.Mesh(
    new THREE.RingGeometry(2.45, 2.48, 96),
    new THREE.MeshBasicMaterial({
      color: '#1bd8d0',
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
    }),
  )
  innerRing.rotation.x = -Math.PI / 2
  innerRing.position.y = 0.008
  scene.add(innerRing)

  return { scene, camera }
}

function newCombatState(): CombatState {
  return {
    playing: false,
    playerHealth: STARTING_HEALTH,
    opponentHealth: STARTING_HEALTH,
    playerX: -2.05,
    playerZ: 0,
    opponentX: 2.05,
    opponentZ: 0,
    playerAttackStart: null,
    playerAttackHit: false,
    opponentAttackStart: null,
    opponentAttackHit: false,
    nextOpponentAttack: 2.1,
  }
}

function GameHomePage() {
  const arenaRef = useRef<HTMLDivElement>(null)
  const combatRef = useRef<CombatState>(newCombatState())
  const keysRef = useRef(new Set<string>())
  const blockingRef = useRef(false)
  const lastPlayerAttackRef = useRef(0)
  const [playerOutfit, setPlayerOutfit] = useState<OutfitId>('dojo')
  const [opponentOutfit, setOpponentOutfit] = useState<OutfitId>('ronin')
  const outfitSelectionRef = useRef({
    player: playerOutfit,
    opponent: opponentOutfit,
  })
  outfitSelectionRef.current.player = playerOutfit
  outfitSelectionRef.current.opponent = opponentOutfit
  const [isPlaying, setIsPlaying] = useState(false)
  const [isBlocking, setIsBlocking] = useState(false)
  const [result, setResult] = useState<'victory' | 'defeat' | null>(null)
  const [sceneError, setSceneError] = useState<string | null>(null)
  const [hud, setHud] = useState<HudState>({
    playerHealth: STARTING_HEALTH,
    opponentHealth: STARTING_HEALTH,
    message: 'A challenger approaches.',
  })

  useEffect(() => {
    const container = arenaRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
    } catch (error) {
      setSceneError(
        error instanceof Error
          ? error.message
          : 'Unable to initialize the WebGL arena.',
      )
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    container.appendChild(renderer.domElement)

    const { scene, camera } = makeArena()
    const player = createFighterModel(0x54f3df, 0xaafcf4)
    const opponent = createFighterModel(0xff5d8f, 0xffbdd0)
    opponent.group.scale.x = -1
    applyOutfit(player, getOutfit(outfitSelectionRef.current.player))
    applyOutfit(opponent, getOutfit(outfitSelectionRef.current.opponent))
    scene.add(player.group, opponent.group)

    let animationFrame = 0
    let previousTime = 0
    const resize = () => {
      const width = container.clientWidth
      const height = container.clientHeight
      if (width === 0 || height === 0) return
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
    }

    const updateHud = (message: string) => {
      const combat = combatRef.current
      setHud({
        playerHealth: combat.playerHealth,
        opponentHealth: combat.opponentHealth,
        message,
      })
    }

    const finishRound = (winner: 'victory' | 'defeat') => {
      const combat = combatRef.current
      combat.playing = false
      setIsPlaying(false)
      setResult(winner)
      updateHud(winner === 'victory' ? 'Rival defeated.' : 'You were disarmed.')
    }

    const frame = (timestamp: number) => {
      animationFrame = window.requestAnimationFrame(frame)
      const combat = combatRef.current
      if (player.appliedOutfit !== outfitSelectionRef.current.player) {
        applyOutfit(player, getOutfit(outfitSelectionRef.current.player))
      }
      if (opponent.appliedOutfit !== outfitSelectionRef.current.opponent) {
        applyOutfit(opponent, getOutfit(outfitSelectionRef.current.opponent))
      }
      const time = timestamp / 1000
      const delta = Math.min(0.04, previousTime === 0 ? 0 : time - previousTime)
      previousTime = time

      const keys = keysRef.current
      const moving =
        combat.playing &&
        (keys.has('KeyW') ||
          keys.has('KeyA') ||
          keys.has('KeyS') ||
          keys.has('KeyD'))

      if (combat.playing) {
        const speed = 3.1 * delta
        if (keys.has('KeyA')) combat.playerX -= speed
        if (keys.has('KeyD')) combat.playerX += speed
        if (keys.has('KeyW')) combat.playerZ -= speed
        if (keys.has('KeyS')) combat.playerZ += speed
        combat.playerX = THREE.MathUtils.clamp(combat.playerX, -4.1, 0.75)
        combat.playerZ = THREE.MathUtils.clamp(combat.playerZ, -2.1, 2.1)

        const distance = Math.abs(combat.opponentX - combat.playerX)
        const depthDistance = Math.abs(combat.opponentZ - combat.playerZ)
        if (distance > 1.55) combat.opponentX -= 1.1 * delta
        if (depthDistance > 0.55) {
          combat.opponentZ +=
            Math.sign(combat.playerZ - combat.opponentZ) * 0.8 * delta
        }
        combat.opponentX = THREE.MathUtils.clamp(combat.opponentX, 0.65, 4.1)

        if (
          time >= combat.nextOpponentAttack &&
          distance < 2.15 &&
          depthDistance < 1
        ) {
          combat.opponentAttackStart = time
          combat.opponentAttackHit = false
          combat.nextOpponentAttack = time + 1.55 + Math.random() * 0.9
        }

        if (
          combat.playerAttackStart !== null &&
          !combat.playerAttackHit &&
          time - combat.playerAttackStart >= ATTACK_DURATION * 0.42
        ) {
          combat.playerAttackHit = true
          const inRange =
            Math.abs(combat.opponentX - combat.playerX) < 2.55 &&
            Math.abs(combat.opponentZ - combat.playerZ) < 1.15
          if (inRange) {
            combat.opponentHealth = applyDamage(
              combat.opponentHealth,
              ATTACK_DAMAGE,
              false,
            )
            updateHud('Clean hit!')
            if (combat.opponentHealth === 0) {
              finishRound('victory')
            }
          } else {
            updateHud('Your blade cuts through the air.')
          }
        }

        if (
          combat.playing &&
          combat.opponentAttackStart !== null &&
          !combat.opponentAttackHit &&
          time - combat.opponentAttackStart >= ATTACK_DURATION * 0.5
        ) {
          combat.opponentAttackHit = true
          const inRange =
            Math.abs(combat.opponentX - combat.playerX) < 2.4 &&
            Math.abs(combat.opponentZ - combat.playerZ) < 1.15
          if (inRange) {
            combat.playerHealth = applyDamage(
              combat.playerHealth,
              14,
              blockingRef.current,
            )
            updateHud(
              blockingRef.current
                ? 'Blocked. Hold your ground!'
                : 'You took a hit.',
            )
            if (combat.playerHealth === 0) {
              finishRound('defeat')
            }
          }
        }

        if (
          combat.playerAttackStart !== null &&
          time - combat.playerAttackStart > ATTACK_DURATION
        ) {
          combat.playerAttackStart = null
        }
        if (
          combat.opponentAttackStart !== null &&
          time - combat.opponentAttackStart > ATTACK_DURATION
        ) {
          combat.opponentAttackStart = null
        }

      }

      player.group.position.set(combat.playerX, 0, combat.playerZ)
      opponent.group.position.set(combat.opponentX, 0, combat.opponentZ)
      poseFighter(
        player,
        time,
        combat.playerAttackStart,
        moving,
        blockingRef.current,
      )
      poseFighter(
        opponent,
        time,
        combat.opponentAttackStart,
        combat.playing && Math.abs(combat.opponentX - combat.playerX) > 1.55,
      )
      renderer.render(scene, camera)
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLElement &&
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName)
      ) {
        return
      }
      if (event.code === 'Space' && combatRef.current.playing) {
        event.preventDefault()
        blockingRef.current = true
        setIsBlocking(true)
      }
      if (event.code.startsWith('Key')) keysRef.current.add(event.code)
    }

    const onKeyUp = (event: KeyboardEvent) => {
      keysRef.current.delete(event.code)
      if (event.code === 'Space') {
        blockingRef.current = false
        setIsBlocking(false)
      }
    }

    const clearKeys = () => {
      keysRef.current.clear()
      blockingRef.current = false
      setIsBlocking(false)
    }

    window.addEventListener('resize', resize)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', clearKeys)
    animationFrame = window.requestAnimationFrame(frame)

    return () => {
      window.cancelAnimationFrame(animationFrame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', clearKeys)
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Line) {
          object.geometry.dispose()
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material]
          materials.forEach((material) => material.dispose())
        }
      })
      player.skinTextures.concat(opponent.skinTextures).forEach((texture) =>
        texture.dispose(),
      )
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  const startRound = () => {
    combatRef.current = {
      ...newCombatState(),
      playing: true,
      nextOpponentAttack: performance.now() / 1000 + 1.8,
    }
    keysRef.current.clear()
    blockingRef.current = false
    setIsBlocking(false)
    lastPlayerAttackRef.current = 0
    setHud({
      playerHealth: STARTING_HEALTH,
      opponentHealth: STARTING_HEALTH,
      message: 'The duel begins!',
    })
    setResult(null)
    setIsPlaying(true)
  }

  const attack = () => {
    const combat = combatRef.current
    const now = performance.now() / 1000
    if (
      !combat.playing ||
      now - lastPlayerAttackRef.current < ATTACK_DURATION + 0.16
    ) {
      return
    }
    combat.playerAttackStart = now
    combat.playerAttackHit = false
    lastPlayerAttackRef.current = now
  }

  const healthBar = (health: number, color: string) => (
    <div className="h-2 overflow-hidden rounded-full bg-white/10">
      <div
        className="h-full rounded-full transition-[width] duration-300"
        style={{ width: `${health}%`, backgroundColor: color }}
      />
    </div>
  )

  return (
    <main className="min-h-[calc(100vh-72px)] bg-[#070a16] px-4 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.3em] text-cyan-300">
              <Swords size={15} /> Neon dojo
            </p>
            <h1 className="text-3xl font-black tracking-tight sm:text-5xl">
              STICK<span className="text-cyan-300">//</span>FIGHT
            </h1>
          </div>
          <div className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-semibold tracking-widest text-slate-300">
            ROUND 01 <span className="mx-2 text-cyan-300">•</span> FIRST TO
            DISARM
          </div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b1020] shadow-[0_24px_100px_rgba(27,216,208,0.08)]">
          <div className="grid gap-4 border-b border-white/10 p-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:px-6">
            <div>
              <div className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-[0.2em]">
                <span className="text-cyan-200">You</span>
                <span className="text-slate-400">{hud.playerHealth}%</span>
              </div>
              {healthBar(hud.playerHealth, '#54f3df')}
            </div>
            <div className="hidden text-[10px] font-black tracking-[0.35em] text-slate-500 sm:block">
              VS
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-[0.2em]">
                <span className="text-pink-200">Rival</span>
                <span className="text-slate-400">{hud.opponentHealth}%</span>
              </div>
              {healthBar(hud.opponentHealth, '#ff5d8f')}
            </div>
          </div>

          <div className="grid gap-3 border-b border-white/10 p-4 sm:grid-cols-2 sm:px-6">
            <OutfitPicker
              fighter="Your fighter"
              value={playerOutfit}
              onChange={setPlayerOutfit}
              accent="#54f3df"
            />
            <OutfitPicker
              fighter="Rival outfit"
              value={opponentOutfit}
              onChange={setOpponentOutfit}
              accent="#ff5d8f"
            />
          </div>

          <div
            ref={arenaRef}
            className="relative h-[52vh] min-h-[340px] max-h-[620px] cursor-crosshair touch-none sm:h-[58vh]"
            onPointerDown={(event) => {
              if (event.button === 0) attack()
            }}
            aria-label="Three-dimensional sword fighting arena"
          >
            {sceneError && (
              <div className="absolute inset-0 z-10 grid place-items-center bg-slate-950/95 p-6 text-center">
                <div className="max-w-md">
                  <p className="text-sm font-bold uppercase tracking-[0.25em] text-pink-300">
                    Arena unavailable
                  </p>
                  <p className="mt-3 text-sm text-slate-300">{sceneError}</p>
                  <p className="mt-2 text-xs text-slate-500">
                    Try a browser with WebGL enabled.
                  </p>
                </div>
              </div>
            )}

            <div className="pointer-events-none absolute inset-x-0 top-4 z-[1] flex justify-center">
              <p
                className="rounded-full border border-white/10 bg-slate-950/70 px-4 py-2 text-xs font-semibold text-slate-200 backdrop-blur"
                aria-live="polite"
              >
                {hud.message}
              </p>
            </div>

            {!isPlaying && !sceneError && (
              <div className="absolute inset-0 z-[2] grid place-items-center bg-[#070a16]/55 p-5 backdrop-blur-[2px]">
                <div className="max-w-sm text-center">
                  <div className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl border border-cyan-300/30 bg-cyan-300/10 text-cyan-200">
                    {result === 'victory' ? (
                      <Trophy size={26} />
                    ) : (
                      <Swords size={26} />
                    )}
                  </div>
                  <p className="text-xs font-bold uppercase tracking-[0.3em] text-cyan-200">
                    {result === 'victory'
                      ? 'Victory'
                      : result === 'defeat'
                        ? 'Defeated'
                        : 'Ready when you are'}
                  </p>
                  <h2 className="mt-2 text-2xl font-black sm:text-3xl">
                    {result === 'victory'
                      ? 'A clean finish.'
                      : result === 'defeat'
                        ? 'Run it back.'
                        : 'Face the rival.'}
                  </h2>
                  <p className="mt-3 text-sm leading-6 text-slate-300">
                    Move with WASD, click in the arena to strike, and hold
                    Space to block.
                  </p>
                  <button
                    type="button"
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={startRound}
                    className="mt-6 rounded-full bg-cyan-300 px-6 py-3 text-xs font-black uppercase tracking-[0.2em] text-slate-950 transition hover:bg-cyan-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-200"
                  >
                    {result ? 'Fight again' : 'Start duel'}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 px-4 py-4 sm:px-6">
            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
              <Shield size={14} className="text-cyan-300" />
              {isPlaying && isBlocking
                ? 'Guard up'
                : 'Protect your opening'}
            </p>
            <div className="flex flex-wrap gap-2">
              <ControlKey keys="W A S D" label="Move" />
              <ControlKey keys="CLICK" label="Strike" />
              <ControlKey keys="SPACE" label="Block" />
            </div>
          </div>
        </section>

        <p className="mt-4 text-center text-[10px] font-medium uppercase tracking-[0.22em] text-slate-600">
          Keep your distance. Find your opening. Finish the round.
        </p>
      </div>
    </main>
  )
}

function ControlKey({ keys, label }: { keys: string; label: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
      <span className="text-[9px] font-black tracking-wider text-slate-200">
        {keys}
      </span>
      <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </span>
    </div>
  )
}

function OutfitPicker({
  fighter,
  value,
  onChange,
  accent,
}: {
  fighter: string
  value: OutfitId
  onChange: (outfit: OutfitId) => void
  accent: string
}) {
  const selectedOutfit = getOutfit(value)

  return (
    <label className="flex min-w-0 items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
      <span
        aria-hidden="true"
        className="size-3 shrink-0 rounded-full shadow-[0_0_14px_currentColor]"
        style={{ color: accent, backgroundColor: accent }}
      />
      <span className="min-w-0 flex-1">
        <span className="block text-[9px] font-bold uppercase tracking-[0.2em] text-slate-400">
          {fighter}
        </span>
        <span className="block truncate text-xs text-slate-200">
          {selectedOutfit.description}
        </span>
      </span>
      <select
        aria-label={`${fighter} outfit`}
        className="max-w-[45%] rounded-lg border border-white/10 bg-[#111729] px-2.5 py-2 text-xs font-bold text-white outline-none transition focus:border-cyan-300"
        value={value}
        onChange={(event) => onChange(event.target.value as OutfitId)}
      >
        {OUTFITS.map((outfit) => (
          <option key={outfit.id} value={outfit.id}>
            {outfit.name}
          </option>
        ))}
      </select>
    </label>
  )
}
