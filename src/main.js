import * as THREE from 'three';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 6, -10);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const ambient = new THREE.AmbientLight(0xffffff, 0.7);
scene.add(ambient);

const sun = new THREE.DirectionalLight(0xffffff, 0.8);
sun.position.set(10, 20, 8);
scene.add(sun);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(300, 300),
  new THREE.MeshStandardMaterial({ color: 0x2f7d32 })
);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);

const track = new THREE.Mesh(
  new THREE.RingGeometry(18, 30, 64),
  new THREE.MeshStandardMaterial({ color: 0x333333, side: THREE.DoubleSide })
);
track.rotation.x = -Math.PI / 2;
track.position.y = 0.02;
scene.add(track);

const lane = new THREE.Mesh(
  new THREE.RingGeometry(23.8, 24.2, 64),
  new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide })
);
lane.rotation.x = -Math.PI / 2;
lane.position.y = 0.03;
scene.add(lane);

const car = new THREE.Group();
const body = new THREE.Mesh(
  new THREE.BoxGeometry(1.4, 0.5, 2.6),
  new THREE.MeshStandardMaterial({ color: 0xd62828 })
);
body.position.y = 0.55;
car.add(body);

const cabin = new THREE.Mesh(
  new THREE.BoxGeometry(1.1, 0.45, 1.2),
  new THREE.MeshStandardMaterial({ color: 0x6ea8fe })
);
cabin.position.set(0, 0.95, -0.15);
car.add(cabin);

car.position.set(0, 0, -24);
scene.add(car);

const keys = {};
window.addEventListener('keydown', (e) => (keys[e.key.toLowerCase()] = true));
window.addEventListener('keyup', (e) => (keys[e.key.toLowerCase()] = false));

let speed = 0;
let heading = 0;
const maxSpeed = 0.45;

function updateCar() {
  const accel = keys.w || keys.arrowup;
  const brake = keys.s || keys.arrowdown;
  const left = keys.a || keys.arrowleft;
  const right = keys.d || keys.arrowright;

  if (accel) speed += 0.006;
  if (brake) speed -= 0.008;
  if (!accel && !brake) speed *= 0.98;

  speed = Math.max(-0.2, Math.min(maxSpeed, speed));

  const steer = (left ? 1 : 0) - (right ? 1 : 0);
  heading += steer * speed * 0.05;

  car.rotation.y = heading;
  car.position.x += Math.sin(heading) * speed;
  car.position.z += Math.cos(heading) * speed;

  const followDistance = 10;
  const followHeight = 5;
  const targetX = car.position.x - Math.sin(heading) * followDistance;
  const targetZ = car.position.z - Math.cos(heading) * followDistance;

  camera.position.lerp(new THREE.Vector3(targetX, followHeight, targetZ), 0.1);
  camera.lookAt(car.position.x, car.position.y + 1, car.position.z);

  const speedKmh = Math.round(Math.abs(speed) * 220);
  document.getElementById('speed').textContent = String(speedKmh);
}

function loop() {
  updateCar();
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}
loop();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
