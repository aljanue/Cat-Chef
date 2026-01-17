import * as THREE from "three";
import { MTLLoader } from 'three/addons/loaders/MTLLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';


let renderer, scene, camera;
let raycaster, mouse;
let cubo;
let burgerModels = [];
let planes=[];
let controls;
let initialCameraPosition, initialCameraRotation;


let progressBar = document.getElementById('progress-bar');
let playButton = document.getElementById('play-button');
let next_rule = document.getElementById('next_rule');
let prev_rule = document.getElementById('prev_rule');
let rule = document.getElementById('rule');
let rules=["Create the burger that appears","Click on the ingredient in order", "If you fail the burger will change and you will lose a life", "Ride the burger to earn points"];
let loadingTime = 4000; // 4 seconds
let startTime = Date.now();

let loadingInterval = setInterval(function () {
    let elapsedTime = Date.now() - startTime;
    let progress = elapsedTime / loadingTime;
    progressBar.style.width = (progress * 100) + 'vw';

    if (elapsedTime >= loadingTime+500) {
        clearInterval(loadingInterval);
        document.getElementById("progress-container").style.display = 'none';
        playButton.style.display = 'flex';
    }
}, 100);
window.nextRule = function() {
    let index = rules.indexOf(rule.innerHTML);
    if(index<rules.length-1){
        rule.innerHTML=rules[index+1];
    }
    if(index == rules.length-1){
        rule.innerHTML=rules[0];
    }
    // Rotate the cube 90 degrees
    if (cubo) {
        new TWEEN.Tween(cubo.rotation)
            .to({ y: cubo.rotation.y - Math.PI / 2 }, 1000)
            .start();
    }
    new TWEEN.Tween(camera.position)
        .to({ x: initialCameraPosition.x, y: initialCameraPosition.y, z: initialCameraPosition.z }, 1000)
        .start();

    new TWEEN.Tween(camera.rotation)
        .to({ x: initialCameraRotation.x, y: initialCameraRotation.y, z: initialCameraRotation.z }, 1000)
        .start();
}

window.prevRule = function() {
    let index = rules.indexOf(rule.innerHTML);
    if(index>0){
        rule.innerHTML=rules[index-1];
    }
    if(index == 0){
        rule.innerHTML=rules[rules.length-1];
    }
    // Rotate the cube 90 degrees
    if (cubo) {
        new TWEEN.Tween(cubo.rotation)
            .to({ y: cubo.rotation.y + Math.PI / 2 }, 1000)
            .start();
    }
    new TWEEN.Tween(camera.position)
        .to({ x: initialCameraPosition.x, y: initialCameraPosition.y, z: initialCameraPosition.z }, 1000)
        .start();

    new TWEEN.Tween(camera.rotation)
        .to({ x: initialCameraRotation.x, y: initialCameraRotation.y, z: initialCameraRotation.z }, 1000)
        .start();
}
init();

function loadBurgerModels() {
    const mtlLoader = new MTLLoader();
    const objLoader = new OBJLoader();

    for (let i = 1; i < 4; i++) {
        mtlLoader.load(`../src/3d/burger${i}.mtl`, function (materials) {
            materials.preload();
            objLoader.setMaterials(materials);
            objLoader.load(`../src/3d/burger${i}.obj`, function (object) {
                object.castShadow = true; // this object will cast shadows
                burgerModels.push(object);
            });
        });
    }
}
function createPlane() {
    // select a random burger model
    let burgerModel = burgerModels[Math.floor(Math.random() * burgerModels.length)];

    // create a clone of the burger model
    let plane = burgerModel.clone();
    plane.castShadow = true; // this object will cast shadows
    
    // set the initial position of the plane to be off screen
    plane.position.y = 10;

    // set a random x and z position around the cube
    let angle = Math.random() * Math.PI * 2;
    let radius = 5; // adjust as needed
    plane.position.x = Math.cos(angle) * radius;
    plane.position.z = Math.sin(angle) * radius;

    // set a random rotation speed
    plane.rotationSpeed = Math.random() * 0.05 - 0.01;

    // set a random fall speed
    plane.fallSpeed = Math.random() * 0.02 + 0.01;

    // add the plane to the scene
    scene.add(plane);

    // add the plane to the planes array
    planes.push(plane);
}

function init() {
    scene = new THREE.Scene();

    renderer = new THREE.WebGLRenderer({ alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    document.body.appendChild(renderer.domElement);
    

    // add camera to the scene
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 4;
    camera.rotation.x = 0.2;
    camera.position.y=-1;

    initialCameraPosition = camera.position.clone();
    initialCameraRotation = camera.rotation.clone();

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; // Habilita la amortiguación (inercia)
    controls.dampingFactor = 0.05; // Debe ser menor que 1 y mayor que 0

    let wallGeometry = new THREE.BoxGeometry(1, 50, 50);

    let wallMaterial = new THREE.MeshLambertMaterial({ color: 0xFFA500 });

    let wall = new THREE.Mesh(wallGeometry, wallMaterial);

    wall.position.x = 5; 
    wall.receiveShadow = true;
    scene.add(wall);


    const mtlLoader = new MTLLoader();
    mtlLoader.load('../src/3d/cubo_catchef.mtl', function (materials) {
        materials.preload();
    
        const objLoader = new OBJLoader();
        objLoader.setMaterials(materials);
        objLoader.load('../src/3d/cubo_catchef.obj', function (object) {            
            // add the loaded object to the scene
            object.rotation.y=Math.PI;
            object.castShadow = true; // this object will cast shadows
            scene.add(object);
            cubo = object;
        });
    });

    // LIGHTS

    const hemiLight = new THREE.HemisphereLight( 0xffffff, 0xffffff, 1);
    hemiLight.color.setHSL( 0.6, 1, 0.6 );
    hemiLight.groundColor.setHSL( 0.095, 1, 0.75 );
    hemiLight.position.set( 0, 50, 0 );
    scene.add( hemiLight );

    const dirLight = new THREE.DirectionalLight( 0xffffff, 1.1 );
    dirLight.color.setHSL( 0.1, 1, 0.95 );
    dirLight.position.set( - 1, 1.75, 1 );
    dirLight.position.multiplyScalar( 30 );
    scene.add( dirLight );

    dirLight.castShadow = true;

    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;

    const d = 10;

    dirLight.shadow.camera.left = - d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = - d;

    dirLight.shadow.camera.far = 3500;
    dirLight.shadow.bias = - 0.0001;


    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();

    // load the burger textures
    loadBurgerModels();

    setInterval(createPlane, 1000);
    // start the animation loop
    animate();
}

function animate() {
    requestAnimationFrame(animate);
    // calculate the new camera position
    for (let plane of planes) {
        plane.position.y -= plane.fallSpeed;
        plane.rotation.z += plane.rotationSpeed;
    }
    // update tweens
    TWEEN.update();

    controls.update();

    // render the scene
    renderer.render(scene, camera);
}

window.addEventListener('resize', function () {
    // update the size of the renderer
    renderer.setSize(window.innerWidth, window.innerHeight);

    // update the aspect ratio of the camera
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
});