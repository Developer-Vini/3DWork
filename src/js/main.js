const canvas = document.getElementById("canvas");
const camera = new THREE.PerspectiveCamera(60, canvas.width / canvas.height, 0.1, 100);
const origin = new THREE.PerspectiveCamera(60, canvas.width / canvas.height, 0.1, 100)

const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    atialias: true
});

const sliderX = document.getElementById('mv-x');
const sliderZ = document.getElementById('mv-z');
const sliderYaw = document.getElementById('mv-yaw');
const moveCamera = document.getElementById('move-camera');
const moveWorld = document.getElementById("move-world")
const cameraText = document.getElementById("move-camera-text");
const worldText = document.getElementById("move-world-text");
const canvas2 = document.getElementById('canvas2');
const renderer2 = new THREE.WebGLRenderer({ canvas: canvas2, antialias: true });
const camera2 = new THREE.PerspectiveCamera(60, canvas2.width / canvas2.height, 0.1, 100);
const renderer3 = new THREE.WebGLRenderer({ canvas: document.getElementById('canvas3'), antialias: true });
const renderer4 = new THREE.WebGLRenderer({ canvas: document.getElementById('canvas4'), antialias: true });


const state = { x: 0, z: 8, yaw: -90, mode: 'camera' };

const scene = new THREE.Scene();
const scene3 = new THREE.Scene();
scene.background = new THREE.Color("#091016");

function updateText() {
    if (state.mode === 'camera') {
        cameraText.textContent = "em (" + state.x.toFixed(1) + '1.6' + state.z.toFixed(1) + '), yaw' + state.yaw.toFixed(0) + '';
        worldText.textContent = 'parado';
    } else {
        cameraText.textContent = 'parada na origem, olhando para -Z';
        worldText.textContent = 'deslocado pela matrix view';
    }
}

function draw() {
    updateText();
    camera.position.set(state.x, 1.6, state.z);
    const angle = state.yaw * Math.PI / 180;
    const front = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
    camera.lookAt(camera.position.clone().add(front));
    camera.updateMatrixWorld(true);

    if (state.mode === 'camera') {
        world.matrixAutoUpdate = true;
        world.position.set(0, 0, 0);
        world.quaternion.identity();
        renderer.render(scene, camera);
    } else {
        world.matrixAutoUpdate = false;
        world.matrix.copy(camera.matrixWorld).invert();
        world.matrixWorldNeedsUpdate = true;
        renderer.render(scene, origin);
    }
    // renderer.render(scene, camera);
}


const world = new THREE.Group();
scene.add(world);

world.add(new THREE.GridHelper(80, 40, 0x3b5060, 0x24343f));

function create(x, z, height, color) {
    const shape = new THREE.BoxGeometry(3, height, 3);
    const material = new THREE.MeshLambertMaterial({ color });
    const property = new THREE.Mesh(shape, material);

    property.position.set(x, height / 2, z);
    world.add(property);
}

world.add(new THREE.AmbientLight(0xfffff, 0.8));
const light = new THREE.DirectionalLight(0xfffff, 0.7);
light.position.set(6, 14, 9);
world.add(light)
world.add(light.target)

sliderX.oninput = function () {
    state.x = parseFloat(sliderX.value);
    draw();
}
sliderZ.oninput = function () {
    state.z = parseFloat(sliderZ.value);
    draw();
}
sliderYaw.oninput = function () {
    state.yaw = parseFloat(sliderYaw.value);
    draw();
}
moveCamera.onclick = function () {
    state.mode = 'camera';
    draw();
};
moveWorld.onclick = function () {
    state.mode = 'world'
    draw();
}

document.getElementById("")
create(-5, 0, 6, 0x1c7c8c);
create(-5, -5, 3, 0x1c7c8c);
create(-5, -10, 8, 0xc2467a);
create(-5, -15, 4, 0x1c7c8c);
create(-5, -20, 5, 0x1c7c8c);

create(5, 0, 6, 0xc2467a);
create(5, -5, 3, 0x1c7c8c);
create(5, -10, 8, 0x1c7c8c);
create(5, -15, 4, 0x1c7c8c);
create(0, -20, 9, 0x3b6fd1);

draw();


camera2.position.set(0, 1.6, 8);

const scene2 = new THREE.Scene();
scene2.background = scene.background;
scene2.add(world.clone());

let yaw = -90, pitch = 0;
let last = null;

function draw2() {
    const a = yaw * Math.PI / 180;
    const b = pitch * Math.PI / 180;
    const front = new THREE.Vector3(
        Math.cos(a) * Math.cos(b),
        Math.sin(b),
        Math.sin(a) * Math.cos(b)
    );

    camera2.lookAt(camera2.position.clone().add(front));
    camera2.updateMatrixWorld(true);
    renderer2.render(scene2, camera2);

    document.getElementById('look-text').textContent = `yaw ${yaw.toFixed(0)} | pitch ${pitch.toFixed(0)} | front (${front.x.toFixed(2)}, ${front.y.toFixed(2)}, ${front.z.toFixed(2)})`;

    const m = new THREE.Matrix4().copy(camera2.matrixWorld).invert().elements;
    let table = '';
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
            table += m[col * 4 + row].toFixed(2).padStart(8);
        }
        table += '\n';
    }
    document.getElementById('matrix').textContent = table;
}

canvas2.onpointerdown = function (e) {
    last = { x: e.clientX, y: e.clientY };
    canvas2.setPointerCapture(e.pointerId);
};
canvas2.onpointerup = canvas2.onpointercancel = function () {
    last = null;
};
canvas2.onpointermove = function (e) {
    if (!last) return;
    yaw += (e.clientX - last.x) * 0.3;
    pitch -= (e.clientY - last.y) * 0.3;
    pitch = Math.max(-89, Math.min(89, pitch));
    last = { x: e.clientX, y: e.clientY };
    draw2();
};

draw2();


scene3.background = scene.background;
scene3.add(world.clone());

const player = new THREE.PerspectiveCamera(60, 2, 0.1, 50);
player.position.set(0, 1.6, 8);
player.updateMatrixWorld(true);

const outside = new THREE.PerspectiveCamera(50, 2, 0.1, 300);
outside.position.set(42, 34, 22);
outside.lookAt(0, 0, -12);

const helper = new THREE.CameraHelper(player);
scene3.add(helper);

const sliderFov = document.getElementById('fov');
const sliderNear = document.getElementById('near');
const sliderFar = document.getElementById('far');

function draw3() {
    player.fov = Number(sliderFov.value);
    player.near = Number(sliderNear.value);
    player.far = Number(sliderFar.value);
    player.updateProjectionMatrix();
    helper.update();

    document.getElementById('fov-text').textContent = player.fov;
    document.getElementById('near-text').textContent = player.near;
    document.getElementById('far-text').textContent = player.far;

    helper.visible = false;
    renderer3.render(scene3, player);
    helper.visible = true;
    renderer4.render(scene3, outside);
}

sliderFov.oninput = draw3;
sliderNear.oninput = draw3;
sliderFar.oninput = draw3;
draw3();