// src/objects/tower.js
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

export function createTower(textureLoader, stoneTexture) {
  const tower = new THREE.Group()
  tower.name = 'blueTower'
  tower.userData.isTower = true
  const gltfLoader = new GLTFLoader()

  /* =========================
     STONE MATERIAL
  ========================= */

  stoneTexture.wrapS = stoneTexture.wrapT = THREE.RepeatWrapping
  stoneTexture.repeat.set(2, 2)
  stoneTexture.colorSpace = THREE.SRGBColorSpace

  const stoneMaterial = new THREE.MeshStandardMaterial({
    map: stoneTexture,
    roughness: 1
  })

  /* =========================
     PAINTED WOOD (BLUE)
  ========================= */

  const paintedWoodColor = textureLoader.load(
    '/assets/textures/tower/PaintedWood007A_1K-JPG_Color.jpg'
  )
  paintedWoodColor.colorSpace = THREE.SRGBColorSpace

  const paintedWoodNormal = textureLoader.load(
    '/assets/textures/tower/PaintedWood007A_1K-JPG_NormalGL.jpg'
  )

  const paintedWoodRoughness = textureLoader.load(
    '/assets/textures/tower/PaintedWood007A_1K-JPG_Roughness.jpg'
  )

  ;[paintedWoodColor, paintedWoodNormal, paintedWoodRoughness].forEach(t => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(1.4, 1.4)
  })

  const paintedWoodMaterial = new THREE.MeshStandardMaterial({
    map: paintedWoodColor,
    normalMap: paintedWoodNormal,
    roughnessMap: paintedWoodRoughness,
    roughness: 0.75,
    metalness: 0,
    color: new THREE.Color(1.35, 1.35, 1.5)
  })

  /* =========================
     TILE BAND
  ========================= */

  const tilesColor = textureLoader.load(
    '/assets/textures/tower/Tiles104_4K-JPG_Color.jpg'
  )
  tilesColor.colorSpace = THREE.SRGBColorSpace
  tilesColor.wrapS = tilesColor.wrapT = THREE.RepeatWrapping
  tilesColor.repeat.set(12, 1)

  tilesColor.generateMipmaps = true
  tilesColor.minFilter = THREE.LinearMipMapLinearFilter
  tilesColor.magFilter = THREE.LinearFilter

  const tilesMaterial = new THREE.MeshStandardMaterial({
    map: tilesColor,
    roughness: 0.05
  })

  /* =========================
     ROOF TEXTURES 
  ========================= */

  const roofColor = textureLoader.load(
    '/assets/textures/tower/RoofColor.jpg'
  )
  roofColor.colorSpace = THREE.SRGBColorSpace
  roofColor.wrapS = roofColor.wrapT = THREE.RepeatWrapping
  roofColor.repeat.set(2.5, 2.5)

  const roofNormal = textureLoader.load(
    '/assets/textures/tower/RoofNormal.jpg'
  )
  roofNormal.wrapS = roofNormal.wrapT = THREE.RepeatWrapping
  roofNormal.repeat.set(2.5, 2.5)

  const roofRoughness = textureLoader.load(
    '/assets/textures/tower/RoofRoughness.jpg'
  )
  roofRoughness.wrapS = roofRoughness.wrapT = THREE.RepeatWrapping
  roofRoughness.repeat.set(2.5, 2.5)

  const roofMaterial = new THREE.MeshStandardMaterial({
    map: roofColor,
    normalMap: roofNormal,
    roughnessMap: roofRoughness,
    roughness: 1,
    metalness: 0
  })

  roofMaterial.normalScale.set(1.2, 1.2)

  /* =========================
     HEIGHTS
  ========================= */

  const stoneBaseHeight = 4.8
  const woodHeight = 4.6
  const tilesHeight = 0.8
  const roofHeight = 3.5

  /* =========================
     STONE BASE
  ========================= */

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(6, stoneBaseHeight, 6),
    stoneMaterial
  )
  base.position.y = stoneBaseHeight / 2
  base.castShadow = true
  base.receiveShadow = true
  tower.add(base)

  /* =========================
     BLUE WOOD PART
  ========================= */

  const upper = new THREE.Mesh(
    new THREE.BoxGeometry(6.6, woodHeight, 6.6),
    paintedWoodMaterial
  )
  upper.position.y = stoneBaseHeight + woodHeight / 2
  upper.castShadow = true
  upper.receiveShadow = true
  tower.add(upper)

  /* =========================
     STAINED GLASS WINDOWS (GLB)
  ========================= */

  gltfLoader.load('/assets/models/window.glb', gltf => {
    const windowModel = gltf.scene

    windowModel.scale.set(1.5, 1.5, 1.5)

    const windowY = stoneBaseHeight + woodHeight / 2
    const distance = 6.6 / 2 + 0.12

    const configs = [
      { x: 0, z: distance, r: Math.PI },
      { x: distance, z: 0, r: -Math.PI / 2 },
      { x: 0, z: -distance, r: 0 },
      { x: -distance, z: 0, r: Math.PI / 2 }
    ]

    configs.forEach(cfg => {
      const win = windowModel.clone()
      win.position.set(cfg.x, windowY, cfg.z)
      win.rotation.y = cfg.r

      win.traverse(obj => {
        if (obj.isMesh) {
          obj.castShadow = true
          obj.receiveShadow = false
        }
      })

      tower.add(win)
    })
  })

  /* =========================
     TILE BAND
  ========================= */

  const tilesBand = new THREE.Mesh(
    new THREE.BoxGeometry(6.7, tilesHeight, 6.7),
    tilesMaterial
  )
  tilesBand.position.y =
    stoneBaseHeight + woodHeight + tilesHeight / 2
  tilesBand.castShadow = true
  tilesBand.receiveShadow = true
  tower.add(tilesBand)

  /* =========================
     ROOF
  ========================= */

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(5, roofHeight, 4),
    roofMaterial
  )
  roof.position.y =
    stoneBaseHeight + woodHeight + tilesHeight + roofHeight / 2
  roof.rotation.y = Math.PI / 4
  roof.castShadow = true
  roof.receiveShadow = true
  tower.add(roof)



  
  return tower
}
