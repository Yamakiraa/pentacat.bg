import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const containers = document.querySelectorAll('.headContainer');
const instances = [];

function loadCigs(container) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );
  camera.position.set(0, 0, 2);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  container.appendChild(renderer.domElement);
//light and controls
  const controls = new OrbitControls(camera, renderer.domElement);
  scene.add(new THREE.AmbientLight(0xffffff, 0.3));
  const light = new THREE.DirectionalLight(0xffffff, 2);
  light.position.set(5, 5, 5);
  scene.add(light);

  //look ar mouse
  let head = null;
  const target = new THREE.Vector3(0, 0, 0);
  const mousePosition = new THREE.Vector2(); 
  const raycaster = new THREE.Raycaster();
  const plane = new THREE.Plane(); 
  const planeNormal = new THREE.Vector3(); 
  const intersectionPoint = new THREE.Vector3();

  //clamp the look rotation instead of a raw unlimited lookAt()
  const MAX_YAW = THREE.MathUtils.degToRad(45);   // left/right limit
  const MAX_PITCH = THREE.MathUtils.degToRad(20); // up/down limit 
  const SMOOTHING = 0.12;                          // 0 = instant snap, 1 = never moves
  const lookHelper = new THREE.Object3D();         // scratch object, never rendered
  const clampedQuat = new THREE.Quaternion();
  const euler = new THREE.Euler(0, 0, 0, 'YXZ');   // YXZ order

  container.addEventListener('pointermove', (e) => {
    const rect = renderer.domElement.getBoundingClientRect();
    mousePosition.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mousePosition.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    planeNormal.copy(camera.position).normalize();
    // CHANGED: correct method name is setFromNormalAndCoplanarPoint
    plane.setFromNormalAndCoplanarPoint(planeNormal, scene.position);

    raycaster.setFromCamera(mousePosition, camera);
    // CHANGED: intersectPlane(plane, outputVector) — two args, not plane.intersectionPoint
    raycaster.ray.intersectPlane(plane, intersectionPoint);

    target.copy(intersectionPoint);
  });
//load model
  const loader = new GLTFLoader();
  loader.load('./models/cigarette_pack_4k.glb', (gltf) => {
    scene.add(gltf.scene);
    head = gltf.scene;
  });


  function animate() {
    requestAnimationFrame(animate);

    if (head) {
      // 1. figure out what "raw" lookAt rotation WOULD be, using a throwaway object
      lookHelper.position.copy(head.getWorldPosition(new THREE.Vector3()));
      lookHelper.lookAt(target);

      // 2. decompose it to yaw/pitch/roll and clamp yaw + pitch
      euler.setFromQuaternion(lookHelper.quaternion, 'YXZ');
      euler.y = THREE.MathUtils.clamp(euler.y, -MAX_YAW, MAX_YAW);
      euler.x = THREE.MathUtils.clamp(euler.x, -MAX_PITCH, MAX_PITCH);
      euler.z = 0; // kill any roll so the pack doesn't tilt sideways

      // 3. rebuild a quaternion from the clamped angles and ease toward it
      clampedQuat.setFromEuler(euler);
      head.quaternion.slerp(clampedQuat, SMOOTHING);
    }
    controls.update();
    renderer.render(scene, camera);
  }
  animate();

return{
 onResize:()=>{
        const newW = container.clientWidth;
        const newH = container.clientHeight;
        renderer.setSize(newW,newH);
        camera.aspect = newW / newH;
        camera.updateProjectionMatrix();
       renderer.render(scene,camera);
      }
    };
}
containers.forEach((el) => {
  const instance = loadCigs(el);
  instances.push(instance);
});
window.addEventListener('resize',()=>{
  instances.forEach(instance => instance.onResize());
});
