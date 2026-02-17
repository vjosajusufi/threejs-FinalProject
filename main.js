import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { Sky } from 'three/examples/jsm/objects/Sky.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { createTower } from './objects/tower.js'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'


const raycaster = new THREE.Raycaster()
const mouse = new THREE.Vector2()

const infoPanel = document.getElementById('towerInfo')
const closeBtn = document.getElementById('closeInfo')


/* =========================
   SCENE
========================= */
const scene = new THREE.Scene()

/* =========================
   CAMERA
========================= */
const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  200
)
camera.position.set(10, 6, 16)
scene.add(camera)

/* =========================
   RENDERER
========================= */
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.shadowMap.enabled = true
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 0.7

document.body.appendChild(renderer.domElement)

const maxAnisotropy = renderer.capabilities.getMaxAnisotropy()


/* =========================
   CONTROLS
========================= */
const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true

/* =========================
   LOADERS
========================= */
const textureLoader = new THREE.TextureLoader()
const gltfLoader = new GLTFLoader()

/* =========================
   GROUND
========================= */
const grass = textureLoader.load('/assets/textures/grass_color.jpg')
grass.colorSpace = THREE.SRGBColorSpace
grass.wrapS = grass.wrapT = THREE.RepeatWrapping
grass.repeat.set(8, 8)

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(40, 40),
  new THREE.MeshStandardMaterial({ map: grass, roughness: 1 })
)
ground.rotation.x = -Math.PI / 2
ground.receiveShadow = true
scene.add(ground)

/* =========================
   WALL PARAMETERS
========================= */
const wallZ = -20
const wallHeight = 5
const wallThickness = 0.6
const wallLength = 40

/* =========================
   STONE MATERIAL
========================= */
const stone = textureLoader.load('/assets/textures/stone_color.jpg')
stone.colorSpace = THREE.SRGBColorSpace
stone.wrapS = stone.wrapT = THREE.RepeatWrapping
stone.repeat.set(4, 1)

const stoneMat = new THREE.MeshStandardMaterial({
  map: stone,
  roughness: 1
})
/* =========================
   TOWER
========================= */


const tower = createTower(textureLoader, stone,maxAnisotropy)
// SCALE (size)
tower.scale.set(1.6, 1.5, 1.4)

//  POSITION (corner placement)
tower.position.set(-16, 0, 16)
scene.add(tower)

console.log(tower.name)
/* =========================
   FRONT WALL GROUP
========================= */
const frontWall = new THREE.Group()
scene.add(frontWall)

/* =========================
   DOOR 
========================= */
gltfLoader.load('/assets/models/wooden_door.glb', gltf => {
  const door = gltf.scene

  // ---- SCALE DOOR (IMPORTANT) ----
  door.scale.set(1.4, 1.6, 1.6)

  // ---- COMPUTE REAL SIZE ----
  door.updateWorldMatrix(true, true)
  const box = new THREE.Box3().setFromObject(door)
  const size = new THREE.Vector3()
  const center = new THREE.Vector3()
  box.getSize(size)
  box.getCenter(center)

  // ---- CENTER GEOMETRY ----
  door.position.set(
    -center.x,
    -box.min.y,
    -center.z
  )

  // ---- FACE FRONT ----
  door.rotation.y =-Math.PI/2

  // ---- PLACE DOOR IN WALL OPENING ----
  door.position.z = wallZ + wallThickness / 2 + 0.02

  // ---- SHADOWS ----
  door.traverse(m => {
    if (m.isMesh) {
      m.castShadow = true
      m.receiveShadow = true
    }
  })

  scene.add(door)

  /* =========================
     WALLS SNAP TO DOOR SIZE
  ========================= */

  const doorWidth = size.x * door.scale.x
  const doorHeight = size.y * door.scale.y

  const sideWidth = (wallLength - doorWidth) / 2

  // LEFT WALL
  const leftWall = new THREE.Mesh(
    new THREE.BoxGeometry(sideWidth, wallHeight, wallThickness),
    stoneMat
  )
  leftWall.position.set(
    -doorWidth / 2 - sideWidth / 2,
    wallHeight / 2,
    wallZ
  )
  frontWall.add(leftWall)

  // RIGHT WALL
  const rightWall = leftWall.clone()
  rightWall.position.x = doorWidth / 2 + sideWidth / 2
  frontWall.add(rightWall)
})

/* =========================
   SIDE & BACK WALLS
========================= */
const backWall = new THREE.Mesh(
  new THREE.BoxGeometry(wallLength, wallHeight, wallThickness),
  stoneMat
)
backWall.position.set(0, wallHeight / 2, 20)
scene.add(backWall)

const sideGeo = new THREE.BoxGeometry(wallThickness, wallHeight, wallLength)

const sideLeft = new THREE.Mesh(sideGeo, stoneMat)
sideLeft.position.set(-20, wallHeight / 2, 0)
scene.add(sideLeft)

const sideRight = sideLeft.clone()
sideRight.position.x = 20
scene.add(sideRight)

// =========================
// STONE PATH 
// =========================


const pathColor = textureLoader.load('/assets/textures/stone_color.jpg')
const pathNormal = textureLoader.load('/assets/textures/stone_normal.jpg')
const pathRoughness = textureLoader.load('/assets/textures/ground/stone_roughness.jpg')

;[pathColor, pathNormal, pathRoughness].forEach(t => {
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
})

// ---- PATH SIZE ----
const pathWidth = 3
const pathLength = 36
const connectorLength = 12

// =========================
// MAIN VERTICAL PATH
// =========================

const mainPathMaterial = new THREE.MeshStandardMaterial({
  map: pathColor.clone(),
  normalMap: pathNormal.clone(),
  roughnessMap: pathRoughness.clone(),
  roughness: 0.3,
  metalness:0.05
})

// vertical tiling
mainPathMaterial.map.repeat.set(1, 8)
mainPathMaterial.normalMap.repeat.set(1, 8)
mainPathMaterial.roughnessMap.repeat.set(1, 8)

const mainPath = new THREE.Mesh(
  new THREE.PlaneGeometry(pathWidth, pathLength),
  mainPathMaterial
)

mainPath.rotation.x = -Math.PI / 2
mainPath.position.set(
  0,      // centered
  0.02,   // slightly above grass
  -2      // toward tower
)

mainPath.receiveShadow = true
scene.add(mainPath)

// =========================
// HORIZONTAL CONNECTOR (PATH to TOWER)
// =========================

const connectorMaterial = new THREE.MeshStandardMaterial({
  map: pathColor.clone(),
  normalMap: pathNormal.clone(),
  roughnessMap: pathRoughness.clone(),
  roughness: 0.3
})

// horizontal tiling
connectorMaterial.map.repeat.set(4, 1)
connectorMaterial.normalMap.repeat.set(4, 1)
connectorMaterial.roughnessMap.repeat.set(4, 1)

const stoneConnector = new THREE.Mesh(
  new THREE.PlaneGeometry(connectorLength, pathWidth),
  connectorMaterial
)

stoneConnector.rotation.x = -Math.PI / 2
stoneConnector.position.set(
  -6,     
  0.021,  
  14.5    
)

stoneConnector.receiveShadow = true
scene.add(stoneConnector)

// =========================
// HOUSE MODEL (LEFT COURTYARD)
// =========================



gltfLoader.load('/assets/models/hause__wooden__red.glb', gltf => {
  const house = gltf.scene

  // Scale
  house.scale.set(1.4, 1.4, 1.4)  
  

  //  POSITION 
  house.position.set(
    14,   
    0,     
    -15   
  )

  //  ROTATION 
  house.rotation.y = -Math.PI/2

  // Shadows
  house.traverse(obj => {
    if (obj.isMesh) {
      obj.castShadow = true
      obj.receiveShadow = true
    }
  })

  scene.add(house)
})
/* =========================
   FOUNTAIN 
========================= */

gltfLoader.load('/assets/models/fountain_water_simulation.glb', gltf => {
  const fountain = gltf.scene

  // AUTO SCALE
  const box = new THREE.Box3().setFromObject(fountain)
  const size = new THREE.Vector3()
  box.getSize(size)

  const targetWidth = 10  // good courtyard size
  const scaleFactor = targetWidth / size.x
  fountain.scale.setScalar(scaleFactor)

  // POSITION
  fountain.position.set(
    -8,   // X 
    0,   // Y
    -4   // Z
  )

  // ---- SHADOWS ----
  fountain.traverse(obj => {
    if (obj.isMesh) {
      obj.castShadow = true
      obj.receiveShadow = true
    }
  })

  scene.add(fountain)

  // ---- ANIMATIONS (water) ----
  if (gltf.animations && gltf.animations.length > 0) {
    fountainMixer = new THREE.AnimationMixer(fountain)
    gltf.animations.forEach(clip => {
      fountainMixer.clipAction(clip).play()
    })
  }
})
/* =========================
   TREES
========================= */
gltfLoader.load('/assets/models/tree_animate.glb', gltf => {
  const baseTree = gltf.scene

  // Base scale
  baseTree.scale.set(0.15, 0.2, 0.2)

  // Fix materials 
  baseTree.traverse(obj => {
    if (!obj.isMesh || !obj.material) return

    const mat = obj.material
    const name = (mat.name || '').toLowerCase()

    //  LEAVES
    if (
      name.includes('leaf') ||
      name.includes('leaves') ||
      name.includes('foliage')
    ) {
      mat.color.multiply(new THREE.Color(0.6, 1.15, 0.6))
      mat.roughness = 0.9
      mat.metalness = 0
    }

    //  TRUNK
    if (
      name.includes('bark') ||
      name.includes('trunk') ||
      name.includes('wood')
    ) {
      mat.color.multiply(new THREE.Color(1.2, 0.85, 0.6))
      mat.roughness = 1.0
      mat.metalness = 0
    }

    if (mat.map) {
      mat.map.colorSpace = THREE.SRGBColorSpace
    }

    mat.needsUpdate = true
    obj.castShadow = true
    obj.receiveShadow = true
  })

  // =========================
  // TREE (AREA A)
  // =========================
  const tree1 = baseTree.clone(true)
  tree1.position.set(-16, 0, 5)     
  tree1.rotation.y = -Math.PI / 2
  scene.add(tree1)

  // =========================
  // TREE  (AREA B)
  // =========================
  const tree2 = baseTree.clone(true)
  tree2.position.set(-4, 0, 17)   
  tree2.rotation.y = -Math.PI 
  scene.add(tree2)
})

/* =========================
   GARDEN TABLE
========================= */

gltfLoader.load('/assets/models/garden_table.glb', gltf => {
  const tableSet = gltf.scene

  // ---------- AUTO SCALE ----------
  const box = new THREE.Box3().setFromObject(tableSet)
  const size = new THREE.Vector3()
  box.getSize(size)

  // target width 
  const targetSize = 9
  const scale = targetSize / size.x
  tableSet.scale.setScalar(scale)

  // POSITION 
  tableSet.position.set(
    4,   
    0,  
    0    
  )

  // ---------- ROTATION ----------
  tableSet.rotation.y = -Math.PI

  // ---------- MATERIAL FIX ----------
  tableSet.traverse(obj => {
    if (!obj.isMesh || !obj.material) return

    const mat = obj.material

    
    if (mat.map) {
      mat.map.colorSpace = THREE.SRGBColorSpace
    }

    
    mat.color.multiply(new THREE.Color(1.1, 0.95, 0.85))
    mat.roughness = 0.9
    mat.metalness = 0.0

    mat.needsUpdate = true

    obj.castShadow = true
    obj.receiveShadow = true
  })

  scene.add(tableSet)
})

/* =========================
   STONE STATUE 
========================= */

gltfLoader.load('/assets/models/statue.glb', gltf => {
  const statue = gltf.scene

  // -------------------------
  // AUTO SCALE 
  // -------------------------
  const box = new THREE.Box3().setFromObject(statue)
  const size = new THREE.Vector3()
  box.getSize(size)

  const targetHeight = 4.5   
  const scale = targetHeight / size.y
  statue.scale.setScalar(scale)

  // -------------------------
  // POSITION 
  // -------------------------
  statue.position.set(
    18,   // X 
    0,     // Y 
    -3     // Z 
  )

 
  statue.rotation.y = -Math.PI / 2

  // -------------------------
  // MATERIAL FIX 
  // -------------------------
  statue.traverse(obj => {
    if (!obj.isMesh) return

    const mat = obj.material

 
    mat.roughness = 0.85
    mat.metalness = 0.0

    // texture color correctness
    if (mat.map) {
      mat.map.colorSpace = THREE.SRGBColorSpace
      mat.map.needsUpdate = true
    }

    mat.needsUpdate = true

    obj.castShadow = true
    obj.receiveShadow = true
  })

  scene.add(statue)
})

// =========================
// LAMPS ALONG THE ROAD
// =========================

const lampPositions = [
  { x: -2.2, z: 12 },
  { x:  2.2, z: 12 },

  { x: -2.2, z:  4},
  { x:  2.2, z: 4 },

  { x: -2.2, z: -2 },
  { x:  2.2, z: -2},

  { x: -2.2, z: -10 },
  { x:  2.2, z: -10},
]


gltfLoader.load('/assets/models/lamp.glb', gltf => {
  const lampModel = gltf.scene

  lampModel.traverse(obj => {
    if (obj.isMesh) {
      obj.castShadow = true
      obj.receiveShadow = true

   
    obj.material.emissive = new THREE.Color(0xffaa55)
    obj.material.emissiveIntensity = 2.5
    obj.material.needsUpdate = true
    }
  })

  lampPositions.forEach(pos => {
    const lamp = lampModel.clone()

    lamp.scale.set(4.2, 4.2, 4.2) 
    lamp.position.set(
      pos.x,
      4,
      pos.z
    )

    scene.add(lamp)
  })
})




/* =========================
   LIGHTING
========================= */
const ambient = new THREE.AmbientLight(0xffffff, 0.35)
scene.add(ambient)
const sun = new THREE.DirectionalLight(0xffffff, 1.2)
sun.color.set(0xfff2cc)
sun.position.set(8, 12, 6)
sun.shadow.mapSize.width = 1024
sun.shadow.mapSize.height = 1024
sun.castShadow = true
scene.add(sun)

/* =========================
   SKY
========================= */
const sky = new Sky()
sky.scale.setScalar(1000)
scene.add(sky)

sky.material.uniforms.turbidity.value = 8
sky.material.uniforms.rayleigh.value = 2
sky.material.uniforms.mieCoefficient.value = 0.005
sky.material.uniforms.mieDirectionalG.value = 0.8


 sky.material.uniforms.sunPosition.value.copy(sun.position)

//////////////////
//Time level function
/////////////////

function setTimeLevel(level) {

  switch (level) {
  // LEVEL 0 — DEFAULT DAY (BASELINE)
    case 0:
       ambient.intensity = 0.35
      sun.intensity = 1.2
      sun.color.set(0xfff2cc)
      sun.position.set(8, 12, 6)

      sky.material.uniforms.turbidity.value = 10
      sky.material.uniforms.rayleigh.value = 2
      sky.material.uniforms.mieCoefficient.value = 0.005
      sky.material.uniforms.mieDirectionalG.value = 0.8
      sky.material.uniforms.sunPosition.value.copy(sun.position)

      renderer.toneMappingExposure = 0.9
      break
  


 //  LEVEL 1 — MORNING 
case 1:
  ambient.intensity = 0
  sun.intensity = 0.6
  sun.color.setRGB(1.0,0.3,0.75)   
  sun.position.set(0.6, 0.15, -0.8)

  sky.material.uniforms.turbidity.value = 12
  sky.material.uniforms.rayleigh.value = 6 
  sky.material.uniforms.mieCoefficient.value = 0.02
  sky.material.uniforms.mieDirectionalG.value = 0.7
  sky.material.uniforms.sunPosition.value.copy(sun.position)

  renderer.toneMappingExposure = 0.65   
  break
    // LEVEL 2 — MORNING (SOFT BLUE)
    case 2:
      ambient.intensity = 0
      sun.intensity = 0.7
      sun.color.set(0xfff1d6)
      sun.position.set(7, 5, 6)

      sky.material.uniforms.turbidity.value = 10
      sky.material.uniforms.rayleigh.value = 3.2
      sky.material.uniforms.sunPosition.value.copy(sun.position)

      renderer.toneMappingExposure = 0.8
      break

    //  LEVEL 3 — MIDDAY (CLEAR BLUE)
    case 3:
      ambient.intensity = 0
      sun.intensity = 1.1
      sun.color.set(0xffffff)
      sun.position.set(12, 11, 0)

      sky.material.uniforms.turbidity.value = 6
      sky.material.uniforms.rayleigh.value = 2
      sky.material.uniforms.sunPosition.value.copy(sun.position)

      renderer.toneMappingExposure = 1.0
      break

    //  LEVEL 4 — SUNSET 
    case 4:
      ambient.intensity = 0
      sun.intensity = 0.45
      sun.color.set(0xffb37a)
      sun.position.set(-5, 3, -5)

      sky.material.uniforms.turbidity.value = 18
      sky.material.uniforms.rayleigh.value = 6
      sky.material.uniforms.mieCoefficient.value = 0.03
      sky.material.uniforms.sunPosition.value.copy(sun.position)

      renderer.toneMappingExposure = 0.7
      break

    //  LEVEL 5 — NIGHT (DEEP BLUE)
    case 5:
      ambient.intensity = 0
      sun.intensity = 0.08
      sun.color.set(0x8899ff)
      sun.position.set(-2, 1, -2)

      sky.material.uniforms.turbidity.value = 25
      sky.material.uniforms.rayleigh.value = 0.3
      sky.material.uniforms.sunPosition.value.copy(sun.position)

      renderer.toneMappingExposure = 0.35
      break
  }
}

// =========================
// KEYBOARD CONTROLS (0 → 5)
// =========================



window.addEventListener('keydown', (e) => {
  switch (e.key) {
    case '0':
      setTimeLevel(0)   // DEFAULT
      break
    case '1':
      setTimeLevel(1)
      break
    case '2':
      setTimeLevel(2)
      break
    case '3':
      setTimeLevel(3)
      break
    case '4':
      setTimeLevel(4)
      break
    case '5':
      setTimeLevel(5)
      break
  }
})


/* =========================
   RESIZE
========================= */
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

let fountainMixer
const clock = new THREE.Clock()

window.addEventListener('click', (event) => {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1

  raycaster.setFromCamera(mouse, camera)

  const intersects = raycaster.intersectObjects(scene.children, true)

  if (intersects.length > 0) {
    const clicked = intersects[0].object

    if (
      clicked.name === 'blueTower' ||
      clicked.parent?.name === 'blueTower'
    ) {
      infoPanel.classList.remove('hidden')
      setTimeout(() => infoPanel.classList.add('show'), 10)
    }
  }
})
closeBtn.addEventListener('click', () => {
  infoPanel.classList.add('hidden')
  setTimeout(() => infoPanel.classList.add('hidden'), 300)
})

/* =========================
   LOOP
========================= */
function animate() {
  requestAnimationFrame(animate)

  const delta = clock.getDelta()
  if (fountainMixer) fountainMixer.update(delta)

  controls.update()
  renderer.render(scene, camera)
}
animate()

//setTimeLevel
setTimeLevel(0)
