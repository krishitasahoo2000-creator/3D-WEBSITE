// ==================== THREE.JS & GSAP SETUP ====================
gsap.registerPlugin(ScrollTrigger);

let scene, camera, renderer, canvas;
let raycaster = new THREE.Raycaster();
let mouse = new THREE.Vector2();
let scroll = 0;
let scrollVelocity = 0;
let isInteracting = false;

const sceneConfig = {
    landing: {
        particles: [],
        portal: null,
        rings: [],
        active: true
    },
    tunnel: {
        segments: [],
        cards: [],
        active: false
    },
    robotics: {
        objects: [],
        droneSwarm: [],
        neuralNetwork: null,
        active: false
    },
    city: {
        buildings: [],
        vehicles: [],
        lights: [],
        active: false
    },
    globe: {
        sphere: null,
        particles: [],
        active: false
    }
};

let interactiveObjects = [];
let selectedObject = null;
const objectsInfo = {
    robot: {
        title: "Advanced Humanoid Robot",
        description: "Latest humanoid robots compete in Techfest events. These robots feature AI capabilities, machine learning algorithms, and advanced sensors for real-world problem solving."
    },
    drone: {
        title: "Autonomous Drone Swarm",
        description: "Coordinated drone swarms demonstrate collective intelligence. Multi-agent systems showcase path planning, collision avoidance, and synchronized flight patterns."
    },
    neural: {
        title: "Neural Network Visualization",
        description: "3D visualization of artificial neural networks. Watch data flow through interconnected nodes, representing how AI systems learn and process information."
    },
    satellite: {
        title: "Communication Satellite",
        description: "Satellites enable global connectivity for Techfest events. Advanced signal processing and orbital mechanics demonstrated through real-time tracking."
    },
    vehicle: {
        title: "Autonomous Vehicle",
        description: "Self-driving vehicles equipped with LIDAR, cameras, and AI. Represents the future of transportation with real-time decision making and path planning."
    },
    globe: {
        title: "Global Impact Network",
        description: "Techfest connects innovators from 50+ countries. This globe shows real-time participation data and international collaborations happening worldwide."
    }
};

// ==================== INITIALIZATION ====================
function init() {
    // Canvas setup
    canvas = document.getElementById('canvas');
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050816);
    scene.fog = new THREE.Fog(0x050816, 2000, 10000);

    // Camera
    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        10000
    );
    camera.position.set(0, 0, 30);

    // Renderer
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;

    // Lighting
    setupLighting();

    // Initial scenes
    createLandingScene();
    createTunnelScene();
    createRoboticsScene();
    createCityScene();
    createGlobeScene();

    // Event listeners
    window.addEventListener('resize', onWindowResize);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('click', onMouseClick);
    window.addEventListener('scroll', onScroll);

    // Hide loading screen
    setTimeout(() => {
        document.getElementById('loadingScreen').style.opacity = '0';
        document.getElementById('loadingScreen').classList.add('hidden');
    }, 2000);

    // Start animation loop
    animate();

    // Setup scroll trigger
    setupScrollTrigger();
}

// ==================== LIGHTING ====================
function setupLighting() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(100, 100, 100);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.left = -300;
    directionalLight.shadow.camera.right = 300;
    directionalLight.shadow.camera.top = 300;
    directionalLight.shadow.camera.bottom = -300;
    scene.add(directionalLight);

    const pointLight1 = new THREE.PointLight(0x00d4ff, 1.5, 500);
    pointLight1.position.set(150, 150, 150);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xb026ff, 1.5, 500);
    pointLight2.position.set(-150, 150, 150);
    scene.add(pointLight2);
}

// ==================== LANDING SCENE ====================
function createLandingScene() {
    // Create time portal
    const portalGroup = new THREE.Group();
    portalGroup.name = 'portal';

    // Portal rings
    for (let i = 1; i <= 5; i++) {
        const geometry = new THREE.TorusGeometry(30 + i * 10, 2, 32, 100);
        const material = new THREE.MeshStandardMaterial({
            color: new THREE.Color().setHSL(0.6 + i * 0.05, 1, 0.5),
            emissive: new THREE.Color().setHSL(0.6 + i * 0.05, 1, 0.4),
            emissiveIntensity: 0.8,
            wireframe: false,
            roughness: 0.3,
            metalness: 0.8
        });
        const ring = new THREE.Mesh(geometry, material);
        ring.castShadow = true;
        ring.receiveShadow = true;
        ring.rotationSpeed = 0.001 * (Math.random() > 0.5 ? -1 : 1) * (i + 1);
        portalGroup.add(ring);
        sceneConfig.landing.rings.push(ring);
    }

    // Portal center sphere
    const centerGeometry = new THREE.SphereGeometry(15, 64, 64);
    const centerMaterial = new THREE.MeshStandardMaterial({
        color: 0x00ffff,
        emissive: 0x00d4ff,
        emissiveIntensity: 1.2,
        wireframe: false,
        roughness: 0.2,
        metalness: 0.9
    });
    const portalSphere = new THREE.Mesh(centerGeometry, centerMaterial);
    portalSphere.castShadow = true;
    portalSphere.receiveShadow = true;
    portalGroup.add(portalSphere);

    portalGroup.position.z = 0;
    scene.add(portalGroup);
    sceneConfig.landing.portal = portalGroup;

    // Particles around portal
    const particleCount = 300;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 300;
        positions[i + 1] = (Math.random() - 0.5) * 300;
        positions[i + 2] = (Math.random() - 0.5) * 300;

        velocities[i] = (Math.random() - 0.5) * 2;
        velocities[i + 1] = (Math.random() - 0.5) * 2;
        velocities[i + 2] = (Math.random() - 0.5) * 2;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
        color: 0x00d4ff,
        size: 0.5,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.8
    });

    const particles = new THREE.Points(geometry, material);
    particles.velocities = velocities;
    scene.add(particles);
    sceneConfig.landing.particles = particles;
}

// ==================== TUNNEL SCENE ====================
function createTunnelScene() {
    const tunnelLength = 2000;
    const segmentCount = 50;

    for (let i = 0; i < segmentCount; i++) {
        const geometry = new THREE.TorusGeometry(100, 10, 32, 32);
        const material = new THREE.MeshStandardMaterial({
            color: new THREE.Color().setHSL(0.6 + (i / segmentCount) * 0.15, 0.8, 0.3),
            emissive: new THREE.Color().setHSL(0.6 + (i / segmentCount) * 0.15, 0.8, 0.2),
            emissiveIntensity: 0.5,
            wireframe: false,
            roughness: 0.4,
            metalness: 0.7
        });

        const segment = new THREE.Mesh(geometry, material);
        segment.position.z = (i - segmentCount / 2) * 40;
        segment.castShadow = true;
        segment.receiveShadow = true;

        scene.add(segment);
        sceneConfig.tunnel.segments.push(segment);
    }

    // Tunnel lights
    for (let i = 0; i < 30; i++) {
        const light = new THREE.PointLight(
            new THREE.Color().setHSL(0.6 + (i / 30) * 0.15, 1, 0.5),
            2,
            300
        );
        light.position.set(100, 0, (i - 15) * 50);
        scene.add(light);
    }
}

// ==================== ROBOTICS SCENE ====================
function createRoboticsScene() {
    // Robot
    const robot = createRobot();
    robot.position.set(-100, 0, -500);
    robot.name = 'robot';
    robot.info = objectsInfo.robot;
    scene.add(robot);
    sceneConfig.robotics.objects.push(robot);
    interactiveObjects.push(robot);

    // Drone swarm
    for (let i = 0; i < 15; i++) {
        const drone = createDrone();
        drone.position.set(
            Math.cos(i / 15 * Math.PI * 2) * 120,
            Math.sin(i / 15 * Math.PI * 2) * 120,
            -500 + Math.random() * 100
        );
        drone.orbitAngle = (i / 15) * Math.PI * 2;
        drone.orbitCenter = new THREE.Vector3(0, 0, -500);
        scene.add(drone);
        sceneConfig.robotics.droneSwarm.push(drone);
    }

    const droneMaster = new THREE.Group();
    droneMaster.children = sceneConfig.robotics.droneSwarm;
    droneMaster.name = 'drone';
    droneMaster.info = objectsInfo.drone;
    interactiveObjects.push(droneMaster);

    // Neural network
    const neuralNet = createNeuralNetwork();
    neuralNet.position.set(100, 0, -500);
    neuralNet.name = 'neural';
    neuralNet.info = objectsInfo.neural;
    scene.add(neuralNet);
    sceneConfig.robotics.neuralNetwork = neuralNet;
    interactiveObjects.push(neuralNet);

    // Satellite
    const satellite = createSatellite();
    satellite.position.set(0, 150, -500);
    satellite.name = 'satellite';
    satellite.info = objectsInfo.satellite;
    scene.add(satellite);
    sceneConfig.robotics.objects.push(satellite);
    interactiveObjects.push(satellite);

    // Autonomous vehicle
    const vehicle = createVehicle();
    vehicle.position.set(100, -100, -500);
    vehicle.name = 'vehicle';
    vehicle.info = objectsInfo.vehicle;
    scene.add(vehicle);
    sceneConfig.robotics.objects.push(vehicle);
    interactiveObjects.push(vehicle);
}

// Create Robot
function createRobot() {
    const robot = new THREE.Group();

    // Head
    const headGeometry = new THREE.BoxGeometry(20, 25, 20);
    const headMaterial = new THREE.MeshStandardMaterial({
        color: 0x1a1aff,
        emissive: 0x0000ff,
        emissiveIntensity: 0.5,
        metalness: 0.9,
        roughness: 0.1
    });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.y = 30;
    robot.add(head);

    // Eyes
    const eyeGeometry = new THREE.SphereGeometry(3, 16, 16);
    const eyeMaterial = new THREE.MeshStandardMaterial({
        color: 0x00ffff,
        emissive: 0x00ffff,
        emissiveIntensity: 1
    });

    const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    leftEye.position.set(-8, 32, 10);
    robot.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    rightEye.position.set(8, 32, 10);
    robot.add(rightEye);

    // Body
    const bodyGeometry = new THREE.BoxGeometry(25, 40, 20);
    const bodyMaterial = new THREE.MeshStandardMaterial({
        color: 0x0a0a2e,
        metalness: 0.8,
        roughness: 0.2
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 0;
    robot.add(body);

    // Arms
    const armGeometry = new THREE.BoxGeometry(8, 30, 8);
    const armMaterial = new THREE.MeshStandardMaterial({
        color: 0x1a1aff,
        metalness: 0.85,
        roughness: 0.15
    });

    const leftArm = new THREE.Mesh(armGeometry, armMaterial);
    leftArm.position.set(-18, 5, 0);
    robot.add(leftArm);

    const rightArm = new THREE.Mesh(armGeometry, armMaterial);
    rightArm.position.set(18, 5, 0);
    robot.add(rightArm);

    // Legs
    const legGeometry = new THREE.BoxGeometry(8, 25, 8);
    const legMaterial = armMaterial;

    const leftLeg = new THREE.Mesh(legGeometry, legMaterial);
    leftLeg.position.set(-10, -25, 0);
    robot.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeometry, legMaterial);
    rightLeg.position.set(10, -25, 0);
    robot.add(rightLeg);

    robot.castShadow = true;
    robot.receiveShadow = true;
    robot.floatHeight = Math.random() * 0.5;
    robot.floatSpeed = 0.05 + Math.random() * 0.05;

    return robot;
}

// Create Drone
function createDrone() {
    const drone = new THREE.Group();

    // Body
    const bodyGeometry = new THREE.BoxGeometry(8, 3, 8);
    const bodyMaterial = new THREE.MeshStandardMaterial({
        color: 0x00d4ff,
        emissive: 0x0088ff,
        emissiveIntensity: 0.6,
        metalness: 0.8,
        roughness: 0.2
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    drone.add(body);

    // Propellers
    for (let i = 0; i < 4; i++) {
        const x = (i % 2 === 0 ? -1 : 1) * 6;
        const z = (i < 2 ? -1 : 1) * 6;

        const propellerGeometry = new THREE.BoxGeometry(2, 0.5, 12);
        const propellerMaterial = new THREE.MeshStandardMaterial({
            color: 0x0066ff,
            transparent: true,
            opacity: 0.8,
            metalness: 0.7
        });
        const propeller = new THREE.Mesh(propellerGeometry, propellerMaterial);
        propeller.position.set(x, 2, z);
        propeller.rotationSpeed = Math.random() * 0.2 + 0.1;
        drone.add(propeller);
    }

    drone.castShadow = true;
    drone.receiveShadow = true;
    return drone;
}

// Create Neural Network
function createNeuralNetwork() {
    const network = new THREE.Group();
    const nodeCount = 8;
    const layers = 4;
    const nodes = [];

    // Create nodes
    for (let l = 0; l < layers; l++) {
        for (let n = 0; n < nodeCount; n++) {
            const geometry = new THREE.SphereGeometry(3, 16, 16);
            const material = new THREE.MeshStandardMaterial({
                color: new THREE.Color().setHSL(0.6 + l * 0.05, 0.8, 0.5),
                emissive: new THREE.Color().setHSL(0.6 + l * 0.05, 0.8, 0.4),
                emissiveIntensity: 0.8,
                metalness: 0.9,
                roughness: 0.1
            });

            const node = new THREE.Mesh(geometry, material);
            node.position.set(
                (l - layers / 2) * 40,
                (n - nodeCount / 2) * 20,
                0
            );
            network.add(node);
            nodes.push(node);
        }
    }

    // Create connections
    for (let i = 0; i < nodes.length - 1; i++) {
        for (let j = i + 1; j < Math.min(i + 5, nodes.length); j++) {
            const geometry = new THREE.BufferGeometry();
            geometry.setAttribute('position', new THREE.BufferAttribute(
                new Float32Array([
                    nodes[i].position.x, nodes[i].position.y, nodes[i].position.z,
                    nodes[j].position.x, nodes[j].position.y, nodes[j].position.z
                ]),
                3
            ));

            const material = new THREE.LineBasicMaterial({
                color: new THREE.Color().setHSL(0.65, 0.8, 0.4),
                transparent: true,
                opacity: 0.4,
                linewidth: 1
            });

            const line = new THREE.Line(geometry, material);
            network.add(line);
        }
    }

    network.nodes = nodes;
    return network;
}

// Create Satellite
function createSatellite() {
    const satellite = new THREE.Group();

    // Body
    const bodyGeometry = new THREE.BoxGeometry(15, 20, 15);
    const bodyMaterial = new THREE.MeshStandardMaterial({
        color: 0xb026ff,
        emissive: 0x8000ff,
        emissiveIntensity: 0.5,
        metalness: 0.85,
        roughness: 0.15
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    satellite.add(body);

    // Solar panels
    for (let i = 0; i < 2; i++) {
        const panelGeometry = new THREE.BoxGeometry(40, 2, 20);
        const panelMaterial = new THREE.MeshStandardMaterial({
            color: 0x0066ff,
            emissive: 0x0044ff,
            emissiveIntensity: 0.7,
            metalness: 0.8
        });
        const panel = new THREE.Mesh(panelGeometry, panelMaterial);
        panel.position.set((i === 0 ? -25 : 25), 0, 0);
        satellite.add(panel);
    }

    // Antenna
    const antennaGeometry = new THREE.CylinderGeometry(1, 1, 30, 16);
    const antennaMaterial = new THREE.MeshStandardMaterial({
        color: 0x00ffff,
        emissive: 0x00ccff,
        emissiveIntensity: 0.8,
        metalness: 0.9
    });
    const antenna = new THREE.Mesh(antennaGeometry, antennaMaterial);
    antenna.position.set(0, 20, 0);
    satellite.add(antenna);

    satellite.castShadow = true;
    satellite.receiveShadow = true;
    satellite.floatHeight = Math.random() * 0.5;
    satellite.floatSpeed = 0.03 + Math.random() * 0.02;
    satellite.rotationSpeed = 0.002;

    return satellite;
}

// Create Autonomous Vehicle
function createVehicle() {
    const vehicle = new THREE.Group();

    // Chassis
    const chassisGeometry = new THREE.BoxGeometry(25, 12, 50);
    const chassisMaterial = new THREE.MeshStandardMaterial({
        color: 0xff006e,
        emissive: 0xcc0055,
        emissiveIntensity: 0.4,
        metalness: 0.8,
        roughness: 0.2
    });
    const chassis = new THREE.Mesh(chassisGeometry, chassisMaterial);
    vehicle.add(chassis);

    // Cabin
    const cabinGeometry = new THREE.BoxGeometry(20, 12, 20);
    const cabinMaterial = new THREE.MeshStandardMaterial({
        color: 0x1a1a3f,
        metalness: 0.7,
        roughness: 0.3
    });
    const cabin = new THREE.Mesh(cabinGeometry, cabinMaterial);
    cabin.position.set(0, 8, -10);
    vehicle.add(cabin);

    // Windows
    const windowGeometry = new THREE.BoxGeometry(18, 10, 2);
    const windowMaterial = new THREE.MeshStandardMaterial({
        color: 0x00ffff,
        transparent: true,
        opacity: 0.5,
        metalness: 0.3
    });
    const window1 = new THREE.Mesh(windowGeometry, windowMaterial);
    window1.position.set(0, 8, 0);
    vehicle.add(window1);

    // Wheels
    const wheelGeometry = new THREE.CylinderGeometry(8, 8, 5, 16);
    const wheelMaterial = new THREE.MeshStandardMaterial({
        color: 0x333333,
        metalness: 0.6,
        roughness: 0.4
    });

    const positions = [
        [-12, 0, -15],
        [12, 0, -15],
        [-12, 0, 15],
        [12, 0, 15]
    ];

    positions.forEach(pos => {
        const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(...pos);
        vehicle.add(wheel);
    });

    // LIDAR sensor on top
    const lidarGeometry = new THREE.CylinderGeometry(5, 5, 3, 16);
    const lidarMaterial = new THREE.MeshStandardMaterial({
        color: 0x00d4ff,
        emissive: 0x0088ff,
        emissiveIntensity: 0.9,
        metalness: 0.9
    });
    const lidar = new THREE.Mesh(lidarGeometry, lidarMaterial);
    lidar.position.set(0, 18, -8);
    vehicle.add(lidar);

    vehicle.castShadow = true;
    vehicle.receiveShadow = true;
    vehicle.floatHeight = Math.random() * 0.3;
    vehicle.floatSpeed = 0.04 + Math.random() * 0.03;

    return vehicle;
}

// ==================== CITY SCENE ====================
function createCityScene() {
    // Futuristic buildings
    for (let i = 0; i < 20; i++) {
        const building = createBuilding();
        building.position.set(
            (Math.random() - 0.5) * 600,
            0,
            -1500 + Math.random() * 500
        );
        scene.add(building);
        sceneConfig.city.buildings.push(building);
    }

    // Flying vehicles
    for (let i = 0; i < 8; i++) {
        const flyingVehicle = createFlyingVehicle();
        flyingVehicle.position.set(
            (Math.random() - 0.5) * 400,
            Math.random() * 300 + 100,
            -1500 + Math.random() * 600
        );
        flyingVehicle.targetX = (Math.random() - 0.5) * 400;
        flyingVehicle.targetZ = -1500 + Math.random() * 600;
        scene.add(flyingVehicle);
        sceneConfig.city.vehicles.push(flyingVehicle);
    }
}

function createBuilding() {
    const building = new THREE.Group();
    const height = Math.random() * 150 + 100;
    const width = Math.random() * 40 + 30;
    const depth = Math.random() * 40 + 30;

    const geometry = new THREE.BoxGeometry(width, height, depth);
    const material = new THREE.MeshStandardMaterial({
        color: new THREE.Color().setHSL(0.6 + Math.random() * 0.15, 0.7, 0.2),
        emissive: new THREE.Color().setHSL(0.6 + Math.random() * 0.15, 0.7, 0.15),
        emissiveIntensity: 0.3,
        metalness: 0.7,
        roughness: 0.3
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.y = height / 2;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    building.add(mesh);

    // Windows
    const windowSize = 5;
    for (let x = 0; x < width; x += 10) {
        for (let y = 0; y < height; y += 10) {
            if (Math.random() > 0.3) {
                const windowGeom = new THREE.BoxGeometry(5, 5, 1);
                const windowMat = new THREE.MeshStandardMaterial({
                    color: 0x00ffff,
                    emissive: 0x00ccff,
                    emissiveIntensity: 0.6,
                    transparent: true,
                    opacity: 0.7
                });
                const window = new THREE.Mesh(windowGeom, windowMat);
                window.position.set(
                    -width / 2 + x,
                    -height / 2 + y,
                    depth / 2 + 1
                );
                building.add(window);
            }
        }
    }

    return building;
}

function createFlyingVehicle() {
    const vehicle = new THREE.Group();

    const bodyGeometry = new THREE.BoxGeometry(20, 8, 30);
    const bodyMaterial = new THREE.MeshStandardMaterial({
        color: 0x00d4ff,
        emissive: 0x0088ff,
        emissiveIntensity: 0.5,
        metalness: 0.85,
        roughness: 0.15
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    vehicle.add(body);

    // Wings
    const wingGeometry = new THREE.BoxGeometry(50, 2, 10);
    const wingMaterial = new THREE.MeshStandardMaterial({
        color: 0x0066ff,
        metalness: 0.8,
        roughness: 0.2
    });

    const leftWing = new THREE.Mesh(wingGeometry, wingMaterial);
    leftWing.position.set(-30, 0, 0);
    vehicle.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeometry, wingMaterial);
    rightWing.position.set(30, 0, 0);
    vehicle.add(rightWing);

    // Engines
    const engineGeometry = new THREE.CylinderGeometry(3, 3, 15, 16);
    const engineMaterial = new THREE.MeshStandardMaterial({
        color: 0xff006e,
        emissive: 0xcc0055,
        emissiveIntensity: 0.7,
        metalness: 0.9
    });

    const leftEngine = new THREE.Mesh(engineGeometry, engineMaterial);
    leftEngine.position.set(-20, -5, 10);
    vehicle.add(leftEngine);

    const rightEngine = new THREE.Mesh(engineGeometry, engineMaterial);
    rightEngine.position.set(20, -5, 10);
    vehicle.add(rightEngine);

    vehicle.castShadow = true;
    vehicle.velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        0,
        (Math.random() - 0.5) * 2
    );

    return vehicle;
}

// ==================== GLOBE SCENE ====================
function createGlobeScene() {
    // Main sphere
    const geometry = new THREE.SphereGeometry(80, 64, 64);
    const material = new THREE.MeshStandardMaterial({
        color: 0x001a4d,
        emissive: 0x003399,
        emissiveIntensity: 0.3,
        wireframe: false,
        metalness: 0.6,
        roughness: 0.4
    });

    const globe = new THREE.Mesh(geometry, material);
    globe.castShadow = true;
    globe.receiveShadow = true;
    globe.position.z = -2200;

    scene.add(globe);
    sceneConfig.globe.sphere = globe;

    // Glowing points on globe
    const pointCount = 50;
    const pointGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(pointCount * 3);

    for (let i = 0; i < pointCount; i++) {
        const phi = Math.acos(-1 + (2 * i) / pointCount);
        const theta = Math.sqrt(pointCount * Math.PI) * phi;

        positions[i * 3] = 80 * Math.cos(theta) * Math.sin(phi);
        positions[i * 3 + 1] = 80 * Math.sin(theta) * Math.sin(phi);
        positions[i * 3 + 2] = 80 * Math.cos(phi);
    }

    pointGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const pointMaterial = new THREE.PointsMaterial({
        color: 0x00ffff,
        size: 3,
        sizeAttenuation: true,
        emissive: 0x00ffff,
        emissiveIntensity: 0.8
    });

    const points = new THREE.Points(pointGeometry, pointMaterial);
    points.position.z = -2200;
    scene.add(points);

    // Connection lines between points
    const lineCount = 200;
    const lineGeometry = new THREE.BufferGeometry();
    const linePositions = new Float32Array(lineCount * 6);

    for (let i = 0; i < lineCount; i++) {
        const p1 = Math.floor(Math.random() * pointCount);
        const p2 = Math.floor(Math.random() * pointCount);

        linePositions[i * 6] = positions[p1 * 3];
        linePositions[i * 6 + 1] = positions[p1 * 3 + 1];
        linePositions[i * 6 + 2] = positions[p1 * 3 + 2];
        linePositions[i * 6 + 3] = positions[p2 * 3];
        linePositions[i * 6 + 4] = positions[p2 * 3 + 1];
        linePositions[i * 6 + 5] = positions[p2 * 3 + 2];
    }

    lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));

    const lineMaterial = new THREE.LineBasicMaterial({
        color: 0x00d4ff,
        transparent: true,
        opacity: 0.3
    });

    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    lines.position.z = -2200;
    scene.add(lines);
}

// ==================== EVENTS ====================
function onWindowResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
}

function onMouseMove(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
}

function onMouseClick() {
    raycaster.setFromCamera(mouse, camera);

    const intersects = raycaster.intersectObjects(interactiveObjects, true);

    if (intersects.length > 0) {
        let clickedObject = intersects[0].object;

        while (clickedObject.parent && !clickedObject.info && clickedObject !== scene) {
            clickedObject = clickedObject.parent;
        }

        if (clickedObject.info) {
            showInfoPanel(clickedObject);
        }
    } else {
        hideInfoPanel();
    }
}

function onScroll(event) {
    scroll = window.scrollY;
    scrollVelocity = scroll / window.innerHeight;

    document.getElementById('timelineProgress').textContent = 
        Math.min(100, Math.floor(scrollVelocity * 100)) + '%';
}

function setupScrollTrigger() {
    // Timeline section
    ScrollTrigger.create({
        trigger: '#timeline',
        start: 'top center',
        onEnter: () => {
            animateMilestones();
        }
    });

    // Robotics section
    ScrollTrigger.create({
        trigger: '#robotics',
        start: 'top center'
    });

    // City section
    ScrollTrigger.create({
        trigger: '#future',
        start: 'top center'
    });

    // Globe section
    ScrollTrigger.create({
        trigger: '#impact',
        start: 'top center'
    });
}

function animateMilestones() {
    const cards = document.querySelectorAll('.milestone-card');
    cards.forEach((card, index) => {
        gsap.to(card, {
            opacity: 1,
            scale: 1,
            duration: 0.8,
            delay: index * 0.2,
            ease: 'back.out'
        });
    });
}

// ==================== INFO PANEL ====================
function showInfoPanel(object) {
    selectedObject = object;
    const panel = document.getElementById('infoPanel');
    document.getElementById('panelTitle').textContent = object.info.title;
    document.getElementById('panelDescription').textContent = object.info.description;

    panel.classList.add('active');
}

function hideInfoPanel() {
    const panel = document.getElementById('infoPanel');
    panel.classList.remove('active');
    selectedObject = null;
}

document.getElementById('closePanel').addEventListener('click', hideInfoPanel);

// ==================== ANIMATIONS ====================
function animate() {
    requestAnimationFrame(animate);

    // Update particles
    if (sceneConfig.landing.particles) {
        const positions = sceneConfig.landing.particles.geometry.attributes.position.array;
        const velocities = sceneConfig.landing.particles.velocities;

        for (let i = 0; i < positions.length; i += 3) {
            positions[i] += velocities[i];
            positions[i + 1] += velocities[i + 1];
            positions[i + 2] += velocities[i + 2];

            if (positions[i] > 150) velocities[i] *= -1;
            if (positions[i] < -150) velocities[i] *= -1;
            if (positions[i + 1] > 150) velocities[i + 1] *= -1;
            if (positions[i + 1] < -150) velocities[i + 1] *= -1;
            if (positions[i + 2] > 150) velocities[i + 2] *= -1;
            if (positions[i + 2] < -150) velocities[i + 2] *= -1;
        }
        sceneConfig.landing.particles.geometry.attributes.position.needsUpdate = true;
    }

    // Rotate portal rings
    sceneConfig.landing.rings.forEach(ring => {
        ring.rotation.z += ring.rotationSpeed;
    });

    // Portal sphere glow
    if (sceneConfig.landing.portal) {
        sceneConfig.landing.portal.children[5].material.emissiveIntensity = 
            0.8 + Math.sin(Date.now() * 0.003) * 0.4;
    }

    // Float robotics objects
    sceneConfig.robotics.objects.forEach(obj => {
        if (obj.floatHeight !== undefined) {
            obj.position.y += Math.sin(Date.now() * 0.001 * obj.floatSpeed) * 0.02;
        }
        obj.rotation.x += 0.002;
        obj.rotation.y += 0.001;
    });

    // Rotate satellite
    if (sceneConfig.robotics.objects[3]) {
        sceneConfig.robotics.objects[3].rotation.z += 0.01;
    }

    // Animate drone swarm
    sceneConfig.robotics.droneSwarm.forEach((drone, i) => {
        drone.orbitAngle += 0.005;
        drone.position.x = Math.cos(drone.orbitAngle) * 120;
        drone.position.y = Math.sin(drone.orbitAngle) * 60;
        drone.rotation.x += 0.01;
    });

    // Pulse neural network
    if (sceneConfig.robotics.neuralNetwork) {
        sceneConfig.robotics.neuralNetwork.nodes.forEach(node => {
            node.material.emissiveIntensity = 0.6 + Math.sin(Date.now() * 0.005) * 0.2;
        });
        sceneConfig.robotics.neuralNetwork.rotation.z += 0.001;
    }

    // Update city vehicles
    sceneConfig.city.vehicles.forEach(vehicle => {
        vehicle.position.x += (vehicle.targetX - vehicle.position.x) * 0.02;
        vehicle.position.z += (vehicle.targetZ - vehicle.position.z) * 0.02;
        vehicle.rotation.z += 0.002;

        if (Math.random() > 0.98) {
            vehicle.targetX = (Math.random() - 0.5) * 400;
            vehicle.targetZ = -1500 + Math.random() * 600;
        }
    });

    // Rotate globe
    if (sceneConfig.globe.sphere) {
        sceneConfig.globe.sphere.rotation.y += 0.0005;
    }

    // Update buildings glow
    sceneConfig.city.buildings.forEach(building => {
        building.children[0].material.emissiveIntensity = 
            0.2 + Math.sin(Date.now() * 0.002) * 0.1;
    });

    // Camera movement based on scroll
    const scrollProgress = scroll / (document.documentElement.scrollHeight - window.innerHeight);
    
    if (scrollProgress < 0.3) {
        camera.position.z = 30 - scrollProgress * 30;
        camera.position.y = 0;
    } else if (scrollProgress < 0.6) {
        camera.position.z = 0 - (scrollProgress - 0.3) * 100;
        camera.position.y = 0;
    } else {
        camera.position.z = -300 - (scrollProgress - 0.6) * 500;
        camera.position.y = (scrollProgress - 0.6) * 100;
    }

    // Parallax with mouse
    const parallaxX = mouse.x * 50;
    const parallaxY = mouse.y * 50;

    camera.position.x += (parallaxX - camera.position.x) * 0.02;
    camera.position.y += (parallaxY - camera.position.y) * 0.02;

    camera.lookAt(0, 0, -500);

    renderer.render(scene, camera);
}

// ==================== INITIALIZE ====================
window.addEventListener('DOMContentLoaded', init);
