// Canvas
const canvas = document.getElementById('globeCanvas')

// Scene
const scene = new THREE.Scene()

// Camera
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
)
camera.position.z = 10

// Renderer
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true
})
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(
  Math.min(window.devicePixelRatio, window.innerWidth < 600 ? 1.5 : 2)
)


// Earth
// Earth
const earthGeometry = new THREE.SphereGeometry(5, 64, 32)

// temporary material (fallback)
const earthMaterial = new THREE.MeshPhongMaterial({
  color: 0x2266ff
})

// create earth mesh
const earth = new THREE.Mesh(earthGeometry, earthMaterial)
scene.add(earth)

// Texture loader
const loader = new THREE.TextureLoader()

loader.load(
  'https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg',
  texture => {
    texture.colorSpace = THREE.SRGBColorSpace

earth.material = new THREE.MeshPhongMaterial({
  map: texture,
  shininess: 15,
  emissive: new THREE.Color(0x112244),
  emissiveIntensity: 0.2
})

  },
  undefined,
  () => {
    console.warn('Texture failed, using color fallback')
  }
)


// Lights
// Lights
const ambientLight = new THREE.AmbientLight(0xffffff, 0.8)
scene.add(ambientLight)

const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5)
directionalLight.position.set(5, 3, 5)
scene.add(directionalLight)

// soft rim light (makes boundaries clear)
const rimLight = new THREE.DirectionalLight(0x88ccff, 0.6)
rimLight.position.set(-5, 0, -5)
scene.add(rimLight)

let isDragging = false
let previousMousePosition = { x: 0, y: 0 }

// Mouse
canvas.addEventListener('mousedown', e => {
  isDragging = true
  previousMousePosition.x = e.clientX
  previousMousePosition.y = e.clientY
})

canvas.addEventListener('mousemove', e => {
  if (!isDragging) return

  const deltaX = e.clientX - previousMousePosition.x
  const deltaY = e.clientY - previousMousePosition.y

  earth.rotation.y += deltaX * 0.005
  earth.rotation.x += deltaY * 0.005

  earth.rotation.x = Math.max(
    -Math.PI / 2,
     Math.min(Math.PI / 2, earth.rotation.x)
  )

  previousMousePosition.x = e.clientX
  previousMousePosition.y = e.clientY
})

window.addEventListener('mouseup', () => {
  isDragging = false
})

// Touch (mobile)
canvas.addEventListener('touchstart', e => {
  isDragging = true
  previousMousePosition.x = e.touches[0].clientX
  previousMousePosition.y = e.touches[0].clientY
})

canvas.addEventListener('touchmove', e => {
  if (!isDragging) return

  const deltaX = e.touches[0].clientX - previousMousePosition.x
  const deltaY = e.touches[0].clientY - previousMousePosition.y

  earth.rotation.y += deltaX * 0.005
  earth.rotation.x += deltaY * 0.005

  earth.rotation.x = Math.max(
    -Math.PI / 2,
     Math.min(Math.PI / 2, earth.rotation.x)
  )

  previousMousePosition.x = e.touches[0].clientX
  previousMousePosition.y = e.touches[0].clientY
})

window.addEventListener('touchend', () => {
  isDragging = false
})

// ⭐ Starfield
const starGeometry = new THREE.BufferGeometry()
const starCount = 3000

const starPositions = new Float32Array(starCount * 3)

for (let i = 0; i < starCount * 3; i++) {
  starPositions[i] = (Math.random() - 0.5) * 200
}

starGeometry.setAttribute(
  'position',
  new THREE.BufferAttribute(starPositions, 3)
)

const starMaterial = new THREE.PointsMaterial({
  color: 0xffffff,
  size: 0.7,
  transparent: true,
  opacity: 0.8
})

const stars = new THREE.Points(starGeometry, starMaterial)
scene.add(stars)


// Animation loop
function animate() {
  requestAnimationFrame(animate)
  earth.rotation.y += 0.001
  renderer.render(scene, camera)
  stars.rotation.y += 0.0001
  starMaterial.opacity = 0.6 + Math.sin(Date.now() * 0.001) * 0.1


}

animate()

// Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})


function latLonToVector3(lat, lon, radius) {
  const phi = (90 - lat) * Math.PI / 180
  const theta = (lon + 180) * Math.PI / 180

  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
     radius * Math.cos(phi),
     radius * Math.sin(phi) * Math.sin(theta)
  )
}
const markerGeometry = new THREE.SphereGeometry(0.1, 16, 16)
const markerMaterial = new THREE.MeshBasicMaterial({ color: 0xff4444 })

// Nalanda (Bihar)
const nalanda = latLonToVector3(25.1365, 85.4430, 5.05)
const nalandaMarker = new THREE.Mesh(markerGeometry, markerMaterial)
nalandaMarker.position.copy(nalanda)
earth.add(nalandaMarker)

// Mumbai (Maharashtra)
const mumbai = latLonToVector3(19.0760, 72.8777, 5.05)
const mumbaiMarker = new THREE.Mesh(markerGeometry, markerMaterial)
mumbaiMarker.position.copy(mumbai)
earth.add(mumbaiMarker)



const curve = new THREE.QuadraticBezierCurve3(
  nalanda,
  nalanda.clone().add(mumbai).multiplyScalar(0.5).setLength(7),
  mumbai
)


const points = curve.getPoints(50)
const pathGeometry = new THREE.BufferGeometry().setFromPoints(points)

const pathMaterial = new THREE.LineBasicMaterial({
  color: 0xffcc66
})

const flightPath = new THREE.Line(pathGeometry, pathMaterial)
earth.add(flightPath)


const time = Date.now() * 0.002
nalandaMarker.scale.setScalar(1 + Math.sin(time) * 0.3)
mumbaiMarker.scale.setScalar(1 + Math.sin(time + 1) * 0.3)
function updateCamera() {
  const aspect = window.innerWidth / window.innerHeight
  camera.aspect = aspect

  if (aspect < 1) {
    // mobile portrait
    camera.position.z = 13
  } else {
    // desktop / landscape
    camera.position.z = 10
  }

  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
}
updateCamera()
window.addEventListener('resize', updateCamera)



const particlesContainer = document.getElementById('particles');

let mousePos = { x: 0, y: 0 };
let trailParticles = [];
let clickParticles = [];
let particleId = 0;

// ==================== Mouse trail ====================
window.addEventListener('mousemove', e => {
  mousePos = { x: e.clientX, y: e.clientY };
});

// ==================== Click explosion ====================
window.addEventListener('click', e => {
  const count = Math.random() > 0.7 ? 12 : 8;
  for(let i=0; i<count; i++){
    const angle = (i / count) * Math.PI * 2;
    const speed = Math.random()*6 + 3;
    addParticle({
      x: e.clientX,
      y: e.clientY,
      vx: Math.cos(angle)*speed,
      vy: Math.sin(angle)*speed,
      life: 1,
      type: Math.random() > 0.6 ? 'heart' : Math.random() > 0.5 ? 'star' : 'sparkle',
      size: Math.random()*16 + 8
    });
  }

  // Bonus particles
  setTimeout(()=>{
    for(let i=0;i<6;i++){
      addParticle({
        x: e.clientX + (Math.random()-0.5)*100,
        y: e.clientY + (Math.random()-0.5)*100,
        vx: (Math.random()-0.5)*3,
        vy: -Math.random()*3 -1,
        life:1,
        type:'heart',
        size: Math.random()*12 +6
      });
    }
  },100);
});

// ==================== Trail particles ====================
setInterval(()=>{
  if(mousePos.x && mousePos.y){
    addParticle({
      x: mousePos.x + (Math.random()-0.5)*20,
      y: mousePos.y + (Math.random()-0.5)*20,
      vx: (Math.random()-0.5)*2,
      vy: (Math.random()-0.5)*2 -1,
      life: 1,
      type: 'sparkle',
      size: Math.random()*8+4
    });
  }
},100);

// ==================== Particle creation ====================
function addParticle(p){
  p.id = particleId++;
  const el = document.createElement('div');
  el.className = 'particle';
  el.style.fontSize = `${p.size}px`;
  el.textContent = p.type==='heart'?'❤️':p.type==='star'?'⭐':'✨';

  // exact position at mouse pointer
  el.style.transform = `translate(${p.x}px, ${p.y}px)`;
  el.style.opacity = 1;

  particlesContainer.appendChild(el);
  p.el = el;
  clickParticles.push(p);
}


// ==================== Animation ====================
function animatep(){
  requestAnimationFrame(animatep);
  const dt = 1/60;

  clickParticles = clickParticles.filter(p=>{
    p.x += p.vx*dt*60;
    p.y += p.vy*dt*60;
    p.vx *= 0.98;
    p.vy = p.vy*0.98 + 0.1*dt*60; // gravity
    p.life -= 0.015*dt*60;

    if(p.life>0){
      p.el.style.transform = `translate(${p.x}px, ${p.y}px) scale(${p.life})`;
      p.el.style.opacity = p.life;
      return true;
    } else {
      particlesContainer.removeChild(p.el);
      return false;
    }
  });
}

animatep();


