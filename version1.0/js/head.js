import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const containers = document.querySelectorAll(".headContainer");
const instances = []; // keep track of {container, camera, renderer} for each scene so resize can update them

function loadCigs(container) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    45, container.clientWidth / container.clientHeight, 0.1, 100
  );
  camera.position.set(0, 0, 2);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  const model = './models/cigarette_pack_4k.glb';

  const target = new THREE.Object3D();
  const intersectionPoint = new THREE.Vector3();
  const planeNormal = new THREE.Vector3();
  const mousePosition = new THREE.Vector2();
  const plane = new THREE.Plane();
  const raycaster = new THREE.Raycaster();
  let head = null;

  window.addEventListener('mousemove', function (e) {
    const rect = renderer.domElement.getBoundingClientRect();
    mousePosition.x = (e.clientX / window.innerWidth) * 2 - 1;
    mousePosition.y = -(e.clientY / window.innerHeight) * 2 + 1;

    planeNormal.copy(camera.position).normalize();
    plane.setFromNormalAndCoplanarPoint(planeNormal, scene.position);
    raycaster.setFromCamera(mousePosition, camera);
    raycaster.ray.intersectPlane(plane, intersectionPoint);
    target.position.copy(intersectionPoint);
  });

  const loader = new GLTFLoader();
  loader.load(model, (gltf) => {
    scene.add(gltf.scene);
    head = gltf.scene;
  });

  scene.add(new THREE.AmbientLight(0xffffff, 0.3));
  const light = new THREE.DirectionalLight(0xffffff, 2);
  light.position.set(5, 5, 5);
  scene.add(light);

  function animate() {
    requestAnimationFrame(animate);
    if (head) head.lookAt(target.position);
    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  // save references so resize can reach them later without rebuilding the scene
  instances.push({ container, camera, renderer });
}

containers.forEach((el) => {
  loadCigs(el);
});

// --- RESIZE LOGIC ---
function resizeHead() {
  instances.forEach(({ container, camera, renderer }) => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix(); // required after changing aspect, or the view will look stretched/distorted

    renderer.setSize(width, height);
  });
}

let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(resizeHead, 150);
});
