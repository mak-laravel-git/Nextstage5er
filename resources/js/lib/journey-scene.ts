import {
    BoxGeometry,
    BufferGeometry,
    CatmullRomCurve3,
    CircleGeometry,
    Color,
    ConeGeometry,
    CylinderGeometry,
    DirectionalLight,
    ExtrudeGeometry,
    Float32BufferAttribute,
    Fog,
    Group,
    HemisphereLight,
    InstancedMesh,
    Mesh,
    MeshStandardMaterial,
    Object3D,
    PerspectiveCamera,
    PlaneGeometry,
    Scene,
    Shape,
    SphereGeometry,
    Vector3,
    WebGLRenderer,
} from 'three';

const colours = {
    navy: '#081e4c',
    orange: '#fa6808',
    mist: '#f3f6fb',
    ground: '#c6d6ee',
    road: '#2b4377',
    white: '#ffffff',
    glass: '#14264d',
    tree: '#8fa9d3',
    building: '#b9c9e4',
};

const paint = (color: string, roughness = 0.75) =>
    new MeshStandardMaterial({ color, roughness });

/** Where on the road (0 to 1) the coach stands at each of the three steps. */
const stops = [0.13, 0.5, 0.86];

const road = new CatmullRomCurve3([
    new Vector3(-46, 0, 4),
    new Vector3(-30, 0, 1),
    new Vector3(-16, 0, -5),
    new Vector3(0, 0, 0),
    new Vector3(15, 0, 6),
    new Vector3(30, 0, 0),
    new Vector3(46, 0, -4),
]);

const up = new Vector3(0, 1, 0);

/** A point beside the road; a positive offset is the side nearest the camera. */
function beside(at: number, offset: number): Vector3 {
    const side = road.getTangentAt(at).cross(up).normalize();

    return road.getPointAt(at).addScaledVector(side, offset);
}

function mesh(
    geometry: BufferGeometry,
    material: MeshStandardMaterial,
    x = 0,
    y = 0,
    z = 0,
): Mesh {
    const result = new Mesh(geometry, material);
    result.position.set(x, y, z);
    result.castShadow = true;
    result.receiveShadow = true;

    return result;
}

type Vehicle = { group: Group; body: Group; wheels: Object3D[] };

/** A coach or minibus in the client's colours, facing +Z. */
function vehicle(length: number, height: number, bodyColour: string): Vehicle {
    const width = 1.5;
    const half = length / 2;
    const floor = 0.32;
    const group = new Group();
    const body = new Group();
    const side = new Group();
    side.rotation.y = -Math.PI / 2;
    body.add(side);
    group.add(body);

    // Side outline with a raked windscreen, pushed out to the full width.
    const outline = new Shape();
    outline.moveTo(-half, floor);
    outline.lineTo(half, floor);
    outline.lineTo(half, floor + height * 0.42);
    outline.lineTo(half - height * 0.2, floor + height);
    outline.lineTo(-half + 0.08, floor + height);
    outline.closePath();
    const bevel = 0.07;
    const shell = new ExtrudeGeometry(outline, {
        depth: width - bevel * 2,
        bevelSize: bevel,
        bevelThickness: bevel,
        bevelSegments: 3,
    });
    shell.translate(0, 0, -(width - bevel * 2) / 2);
    side.add(mesh(shell, paint(bodyColour, 0.4)));

    const glass = paint(colours.glass, 0.15);
    const windowHeight = height * 0.34;
    const windowY = floor + height * 0.71;
    const count = Math.round(length / 0.85);
    const span = length - height * 0.4 - 0.4;
    const pane = new BoxGeometry(
        span / count - 0.07,
        windowHeight,
        width + 0.04,
    );

    for (let index = 0; index < count; index++) {
        side.add(
            mesh(
                pane,
                glass,
                -half + 0.25 + (span / count) * (index + 0.5),
                windowY,
            ),
        );
    }

    const rake = Math.atan2(height * 0.2, height * 0.58);
    const windscreen = mesh(
        new BoxGeometry(0.05, height * 0.5, width - 0.22),
        glass,
        half - height * 0.1 + 0.06,
        floor + height * 0.7,
    );
    windscreen.rotation.z = rake;
    side.add(windscreen);

    // The two sweeping stripes of the logo, on both sides.
    const stripeColours = [
        colours.orange,
        bodyColour === colours.navy ? colours.white : colours.navy,
    ];
    stripeColours.forEach((stripeColour, index) => {
        const start = -half + 0.1 + index * 0.5;
        const stripe = new Shape();
        stripe.moveTo(start, floor + 0.02);
        stripe.quadraticCurveTo(
            start + length * 0.12,
            floor + height * 0.4,
            start + length * 0.5,
            floor + height * 0.47,
        );
        stripe.quadraticCurveTo(
            start + length * 0.2,
            floor + height * 0.32,
            start + 0.38,
            floor + 0.02,
        );
        const geometry = new ExtrudeGeometry(stripe, {
            depth: width + 0.03,
            bevelEnabled: false,
        });
        geometry.translate(0, 0, -(width + 0.03) / 2);
        side.add(mesh(geometry, paint(stripeColour, 0.5)));
    });

    const lamp = new MeshStandardMaterial({
        color: '#fff3d6',
        emissive: '#ffd9a0',
        emissiveIntensity: 0.6,
    });
    const lampGeometry = new BoxGeometry(0.06, 0.14, 0.3);

    for (const z of [-0.48, 0.48]) {
        side.add(mesh(lampGeometry, lamp, half + 0.06, floor + 0.3, z));
    }

    const mirror = new BoxGeometry(0.1, 0.34, 0.12);

    for (const z of [-0.92, 0.92]) {
        side.add(
            mesh(
                mirror,
                paint(colours.navy),
                half - 0.02,
                floor + height * 0.72,
                z,
            ),
        );
    }

    const tyre = new CylinderGeometry(0.36, 0.36, 0.26, 24);
    tyre.rotateX(Math.PI / 2);
    const hub = new BoxGeometry(0.3, 0.1, 0.28);
    const wheels: Object3D[] = [];
    const wheelHolder = new Group();
    wheelHolder.rotation.y = -Math.PI / 2;

    for (const x of [half - 0.95, -half + 1.05]) {
        for (const z of [-0.66, 0.66]) {
            const wheel = new Group();
            wheel.add(mesh(tyre, paint('#1c2740', 0.9)));
            wheel.add(mesh(hub, paint('#c9d3e6', 0.4)));
            wheel.position.set(x, 0.36, z);
            wheelHolder.add(wheel);
            wheels.push(wheel);
        }
    }

    group.add(wheelHolder);

    return { group, body, wheels };
}

function roadSurface(width: number): BufferGeometry {
    const segments = 160;
    const positions: number[] = [];
    const indices: number[] = [];

    for (let index = 0; index <= segments; index++) {
        for (const offset of [-width / 2, width / 2]) {
            const point = beside(index / segments, offset);
            positions.push(point.x, 0.02, point.z);
        }

        if (index < segments) {
            const first = index * 2;
            indices.push(first, first + 1, first + 2);
            indices.push(first + 1, first + 3, first + 2);
        }
    }

    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    return geometry;
}

function mapPin(): Group {
    const pin = new Group();
    const orange = paint(colours.orange, 0.45);
    const point = mesh(new ConeGeometry(0.5, 1.15, 32), orange, 0, 0.58);
    point.rotation.x = Math.PI;
    pin.add(point);
    pin.add(mesh(new SphereGeometry(0.62, 32, 24), orange, 0, 1.45));
    pin.add(
        mesh(
            new SphereGeometry(0.3, 24, 16),
            paint(colours.white),
            0,
            1.5,
            0.4,
        ),
    );

    return pin;
}

/** Same layout on every visit, so no Math.random(). */
function sequence(seed: number): () => number {
    let value = seed;

    return () => {
        value = (value * 16807) % 2147483647;

        return value / 2147483647;
    };
}

function scenery(): Group {
    const group = new Group();
    const next = sequence(29);
    const placer = new Object3D();

    const treeCount = 90;
    const trees = new InstancedMesh(
        new ConeGeometry(0.75, 2.2, 7),
        paint(colours.tree, 1),
        treeCount,
    );
    trees.castShadow = true;

    for (let index = 0; index < treeCount; index++) {
        const far = index % 4 !== 0;
        const spot = beside(
            next(),
            far ? -(7 + next() * 17) : 8.5 + next() * 5,
        );
        const size = far ? 0.7 + next() * 0.8 : 0.4 + next() * 0.25;
        placer.position.set(spot.x, 1.1 * size, spot.z);
        placer.scale.setScalar(size);
        placer.updateMatrix();
        trees.setMatrixAt(index, placer.matrix);
    }

    group.add(trees);

    // A few houses at the pick-up.
    const wall = paint(colours.white, 0.9);
    const roof = paint(colours.building, 0.9);

    [0.08, 0.13, 0.185].forEach((at, index) => {
        const house = new Group();
        const tall = 1.6 + (index % 2) * 0.6;
        house.add(mesh(new BoxGeometry(2.3, tall, 1.9), wall, 0, tall / 2));
        const top = mesh(new ConeGeometry(1.85, 1.1, 4), roof, 0, tall + 0.55);
        top.rotation.y = Math.PI / 4;
        house.add(top);
        house.add(
            mesh(
                new BoxGeometry(0.45, 0.9, 0.1),
                paint(colours.navy),
                0.3,
                0.45,
                0.95,
            ),
        );
        house.position.copy(beside(at, -5.6 - (index % 2)));
        group.add(house);
    });

    // A clock tower at the destination, after the one in the client's photo.
    const tower = new Group();
    const stone = paint(colours.building, 0.9);
    tower.add(mesh(new BoxGeometry(1.5, 6, 1.5), stone, 0, 3));
    tower.add(mesh(new BoxGeometry(1.8, 1.7, 1.8), wall, 0, 6.6));
    const face = mesh(
        new CylinderGeometry(0.62, 0.62, 1.9, 32),
        paint(colours.navy),
        0,
        6.6,
    );
    face.rotation.x = Math.PI / 2;
    tower.add(face);
    const spire = mesh(
        new ConeGeometry(1.25, 2.2, 4),
        paint(colours.orange),
        0,
        8.5,
    );
    spire.rotation.y = Math.PI / 4;
    tower.add(spire);
    tower.scale.setScalar(0.6);
    tower.position.copy(beside(0.885, -8.5));
    group.add(tower);
    const hall = mesh(new BoxGeometry(6, 2.4, 2), stone, 0, 1.2);
    hall.position.add(beside(0.945, -7));
    group.add(hall);

    return group;
}

const smooth = (value: number) => value * value * (3 - 2 * value);

/** Scroll progress to road position, resting for a moment at every stop. */
function roadPosition(progress: number): number {
    const leg = Math.min(progress * 2, 1.9999);
    const index = Math.floor(leg);
    const moving = Math.min(Math.max((leg - index - 0.12) / 0.76, 0), 1);

    return stops[index] + (stops[index + 1] - stops[index]) * smooth(moving);
}

export type JourneyScene = {
    setProgress: (progress: number) => void;
    setVisible: (visible: boolean) => void;
    dispose: () => void;
};

/** Throws when the browser has no WebGL. */
export function createJourneyScene(
    canvas: HTMLCanvasElement,
    still: boolean,
): JourneyScene {
    const renderer = new WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;

    const scene = new Scene();
    scene.fog = new Fog(new Color(colours.mist), 20, 42);
    const camera = new PerspectiveCamera(32, 1, 0.1, 80);

    scene.add(new HemisphereLight('#ffffff', '#b4c6e6', 1.8));
    const sun = new DirectionalLight('#fff4e6', 2.1);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -14;
    sun.shadow.camera.right = 14;
    sun.shadow.camera.top = 14;
    sun.shadow.camera.bottom = -14;
    sun.shadow.normalBias = 0.04;
    scene.add(sun, sun.target);

    const ground = mesh(new CircleGeometry(110, 48), paint(colours.ground, 1));
    ground.rotation.x = -Math.PI / 2;
    ground.castShadow = false;
    scene.add(ground);

    const tarmac = mesh(roadSurface(3.6), paint(colours.road, 0.95));
    tarmac.castShadow = false;
    scene.add(tarmac);

    const dashCount = 60;
    const dashGeometry = new PlaneGeometry(0.13, 0.85);
    dashGeometry.rotateX(-Math.PI / 2);
    const dashes = new InstancedMesh(
        dashGeometry,
        paint(colours.orange),
        dashCount,
    );
    const placer = new Object3D();

    for (let index = 0; index < dashCount; index++) {
        const at = (index + 0.5) / dashCount;
        placer.position.copy(road.getPointAt(at)).setY(0.035);
        placer.lookAt(placer.position.clone().add(road.getTangentAt(at)));
        placer.updateMatrix();
        dashes.setMatrixAt(index, placer.matrix);
    }

    scene.add(dashes, scenery());

    const pins = stops.map((at, index) => {
        const pin = mapPin();
        // The middle one stands on the near side, clear of the parked vehicles.
        pin.position.copy(
            index === 1 ? beside(at + 0.078, 2.8) : beside(at + 0.05, -2.8),
        );
        scene.add(pin);

        return pin;
    });

    // Other operators waiting at the "compare quotes" stop.
    [
        { at: 0.51, offset: -3.4, colour: colours.navy },
        { at: 0.56, offset: -3.4, colour: colours.white },
    ].forEach(({ at, offset, colour }) => {
        const { group } = vehicle(3.5, 1.45, colour);
        group.position.copy(beside(at, offset));
        group.lookAt(group.position.clone().add(road.getTangentAt(at)));
        scene.add(group);
    });

    const coach = vehicle(5.6, 1.95, colours.white);
    scene.add(coach.group);

    const roadLength = road.getLength();
    let target = 0;
    let progress = -1;
    let visible = false;
    let frame = 0;
    let last = 0;

    const draw = () => {
        const at = roadPosition(progress);
        const position = road.getPointAt(at);
        const direction = road.getTangentAt(at);
        const travelled = at * roadLength;

        coach.group.position.copy(position);
        coach.group.lookAt(position.clone().add(direction));
        coach.body.position.y = Math.sin(travelled * 2.2) * 0.018;
        coach.wheels.forEach((wheel) => {
            wheel.rotation.z = -travelled / 0.36;
        });

        pins.forEach((pin, index) => {
            const near = Math.max(0, 1 - Math.abs(at - stops[index]) / 0.12);
            pin.scale.setScalar(0.75 + smooth(near) * 0.45);
            pin.rotation.y = (1 - smooth(near)) * Math.PI;
        });

        // The camera swings from the coach's front corner round to its side.
        const angle = 0.75 - progress * 0.6;
        const distance =
            (camera.aspect < 1.15 ? 17 : 15) + Math.sin(progress * Math.PI) * 4;
        camera.position.set(
            position.x + Math.sin(angle) * distance,
            5.6,
            position.z + Math.cos(angle) * distance,
        );
        camera.lookAt(position.x + 0.4, 1.5, position.z);

        sun.position.set(position.x + 6, 13, position.z + 8);
        sun.target.position.copy(position);

        renderer.render(scene, camera);
    };

    // Runs only while the coach still has somewhere to go.
    const tick = (now: number) => {
        // The first frame can be stamped slightly before wake() was called.
        const elapsed = Math.min(Math.max((now - last) / 1000, 0), 0.05);
        last = now;
        progress += (target - progress) * (1 - Math.exp(-elapsed * 7));

        if (Math.abs(target - progress) < 0.0004) {
            progress = target;
        }

        draw();
        frame =
            visible && progress !== target ? requestAnimationFrame(tick) : 0;
    };

    const wake = () => {
        if (visible && !frame && progress !== target) {
            last = performance.now();
            frame = requestAnimationFrame(tick);
        }
    };

    const resize = () => {
        const { clientWidth, clientHeight } = canvas;

        if (!clientWidth || !clientHeight) {
            return;
        }

        renderer.setSize(clientWidth, clientHeight, false);
        camera.aspect = clientWidth / clientHeight;
        camera.updateProjectionMatrix();
        draw();
    };

    progress = target = still ? 0.5 : 0;
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    return {
        setProgress(value) {
            if (!still) {
                target = Math.min(Math.max(value, 0), 1);
                wake();
            }
        },
        setVisible(value) {
            visible = value;
            wake();
        },
        dispose() {
            cancelAnimationFrame(frame);
            observer.disconnect();
            scene.traverse((object) => {
                if (object instanceof Mesh) {
                    (object.geometry as BufferGeometry).dispose();
                    (object.material as MeshStandardMaterial).dispose();
                }
            });
            sun.dispose();
            renderer.dispose();
        },
    };
}
