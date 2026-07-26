import {
    AnimationGroup,
    BabylonFileLoaderConfiguration,
    Color3,
    Color4,
    DirectionalLight,
    DynamicTexture,
    Engine,
    KeyboardEventTypes,
    Mesh,
    MeshBuilder,
    PBRMaterial,
    PointLight,
    Scene,
    SceneLoader,
    ShadowGenerator,
    StandardMaterial,
    TransformNode,
    UniversalCamera,
    Vector3,
} from "@babylonjs/core";
import "@babylonjs/materials";
import "@babylonjs/loaders/glTF";

import * as CANNON from "cannon";

import { appendScene } from "./scenes/tools";

export class Game {
    /**
     * Defines the engine used to draw the game using Babylon.JS and WebGL.
     */
    public engine: Engine;
    /**
     * Defines the scene used to store and draw elements in the canvas.
     */
    public scene: Scene;

    /**
     * Constructor.
     */
    public constructor() {
        this.engine = new Engine(document.getElementById("renderCanvas") as HTMLCanvasElement, true);
        this.scene = new Scene(this.engine);

        this._bindEvents();
        this._loadScene();
    }

    /**
     * Loads the first scene.
     */
    private async _loadScene(): Promise<void> {
        const rootUrl = "./scenes/_assets/";

        BabylonFileLoaderConfiguration.LoaderInjectedPhysicsEngine = CANNON;

        await appendScene(this.scene, rootUrl, "../scene/scene.babylon");

        await this._configureHouse();

        this.scene.activeCamera.attachControl(this.engine.getRenderingCanvas(), false);

        // Render.
        this.engine.runRenderLoop(() => this.scene.render());
    }

    /**
     * Completes the editor scene at runtime, keeping its house, stairs and robot.
     */
    private async _configureHouse(): Promise<void> {
        const scene = this.scene;
        scene.collisionsEnabled = true;
        scene.gravity = new Vector3(0, -9.81, 0);
        scene.clearColor = new Color4(0.005, 0.008, 0.045, 1);
        scene.ambientColor = new Color3(0.015, 0.02, 0.05);

        const solidName = /pared|piso|ground|techo|grada|division/i;
        scene.meshes.forEach((mesh) => {
            if (solidName.test(mesh.name)) {
                mesh.checkCollisions = true;
            }
        });

        // The original full slab blocked the stair opening. Four invisible slabs
        // retain the second floor while leaving the existing staircase usable.
        const secondFloor = scene.getMeshByName("Segundo_Piso");
        if (secondFloor) {
            secondFloor.checkCollisions = false;
            secondFloor.setEnabled(false);
            [
                { name: "Suelo_Piso2_Norte", size: [10, 0.2, 4], pos: [0, 3, -3] },
                { name: "Suelo_Piso2_Sur", size: [10, 0.2, 4], pos: [0, 3, 3] },
                { name: "Suelo_Piso2_Este", size: [4, 0.2, 2], pos: [3, 3, 0] },
                { name: "Suelo_Piso2_Oeste", size: [1.5, 0.2, 2], pos: [-4.25, 3, 0] },
            ].forEach((part) => {
                const slab = MeshBuilder.CreateBox(part.name, {
                    width: part.size[0], height: part.size[1], depth: part.size[2],
                }, scene);
                slab.position = Vector3.FromArray(part.pos);
                slab.material = secondFloor.material;
                slab.visibility = 1;
                slab.checkCollisions = true;
                slab.receiveShadows = true;
            });
        }

        const player = MeshBuilder.CreateBox("PlayerCollider", {
            width: 0.7, height: 1.8, depth: 0.7,
        }, scene);
        player.position.set(2.5, 1.05, 2.5);
        player.visibility = 0;
        player.isPickable = false;
        player.checkCollisions = true;
        player.ellipsoid = new Vector3(0.38, 0.9, 0.38);
        player.ellipsoidOffset = new Vector3(0, 0, 0);

        let playerAnimations: AnimationGroup[] = [];
        try {
            const imported = await SceneLoader.ImportMeshAsync(
                "", "./scenes/_assets/", "RobotExpressive.glb", scene
            );
            const robotRoot = imported.meshes[0];
            robotRoot.name = "PlayerRoot";
            robotRoot.setParent(player);
            robotRoot.position.set(0, -0.9, 0);
            robotRoot.rotationQuaternion = null;
            // RobotExpressive faces +Z in this asset; no 180° correction is needed.
            robotRoot.rotation.set(0, 0, 0);
            robotRoot.scaling.setAll(0.3);
            imported.meshes.forEach((mesh) => {
                mesh.setEnabled(true);
                mesh.isVisible = true;
                mesh.visibility = 1;
                mesh.checkCollisions = false;
                mesh.alwaysSelectAsActiveMesh = true;
                // Avoid seeing the inside of the head in first-person view.
                if (/head/i.test(mesh.name)) {
                    mesh.visibility = 0;
                }
            });
            playerAnimations = imported.animationGroups;
        } catch (error) {
            console.error("No se pudo cargar RobotExpressive.glb:", error);
            console.warn("RobotExpressive no fue encontrado; se usará el collider visible de respaldo.");
            player.visibility = 0.8;
            const fallbackMaterial = new StandardMaterial("Material_Player_Respaldo", scene);
            fallbackMaterial.emissiveColor = new Color3(0.15, 0.55, 1);
            player.material = fallbackMaterial;
        }

        const camera = new UniversalCamera("Camara_Primera_Persona", Vector3.Zero(), scene);
        camera.parent = player;
        camera.position.set(0, 0.7, 0.12);
        camera.minZ = 0.04;
        camera.speed = 0;
        camera.angularSensibility = 850;
        camera.inertia = 0.12;
        // Movement belongs exclusively to the collision-controlled player.
        camera.keysUp = [];
        camera.keysDown = [];
        camera.keysLeft = [];
        camera.keysRight = [];
        scene.activeCamera = camera;

        this._configurePlayer(player, playerAnimations);
        this._animateExistingModels();
        this._configureWallMaterials();
        this._createExitDoor();
        this._configureNight(player);
        this._createWaterAndFire();
    }

    private _configureWallMaterials(): void {
        const texture = new DynamicTexture("Textura_Pared_Revoque", {
            width: 512, height: 512,
        }, this.scene, false);
        const context = texture.getContext();
        context.fillStyle = "#c9c1b2";
        context.fillRect(0, 0, 512, 512);
        // Soft masonry pattern gives the walls readable scale without external assets.
        context.strokeStyle = "#a89f91";
        context.lineWidth = 5;
        for (let y = 0; y <= 512; y += 64) {
            context.beginPath();
            context.moveTo(0, y);
            context.lineTo(512, y);
            context.stroke();
            const offset = (y / 64) % 2 === 0 ? 0 : 64;
            for (let x = offset; x <= 512; x += 128) {
                context.beginPath();
                context.moveTo(x, y);
                context.lineTo(x, y + 64);
                context.stroke();
            }
        }
        texture.update();
        texture.uScale = 4;
        texture.vScale = 2;

        const material = new StandardMaterial("Material_Pared_Texturizada", this.scene);
        material.diffuseTexture = texture;
        material.diffuseColor = new Color3(0.9, 0.88, 0.82);
        material.specularColor = new Color3(0.06, 0.06, 0.06);
        this.scene.meshes
            .filter((mesh) => /pared|division/i.test(mesh.name))
            .forEach((mesh) => {
                mesh.material = material;
            });
    }

    private _animateExistingModels(): void {
        // Keep the editor models as inhabitants of the patio and play one
        // non-conflicting animation per imported skeleton.
        const existingRoots = this.scene.meshes.filter((mesh) => mesh.name === "__root__");
        existingRoots.forEach((root, index) => {
            const hasRobotArmature = root.getChildTransformNodes(false)
                .some((node) => /robotarmature/i.test(node.name));
            root.position.set(index % 2 === 0 ? -2.2 : 2.2, 0, 8);
            if (hasRobotArmature) root.scaling.setAll(0.3);
            root.setEnabled(true);
            root.getChildMeshes(false).forEach((mesh) => {
                mesh.setEnabled(true);
                mesh.isVisible = true;
            });
        });

        const dance = this.scene.animationGroups.find((group) => /^dance$/i.test(group.name));
        const secondary = this.scene.animationGroups.find((group) => /^animation0$/i.test(group.name));
        if (dance) dance.start(true, 0.85, dance.from, dance.to, false);
        if (secondary) secondary.start(true, 0.8, secondary.from, secondary.to, false);
    }

    private _createExitDoor(): void {
        const originalWall = this.scene.getMeshByName("pared sur");
        if (!originalWall) return;
        originalWall.setEnabled(false);

        const wallMaterial = this.scene.getMaterialByName("Material_Pared_Texturizada");
        const makeWall = (name: string, width: number, height: number, x: number, y: number): Mesh => {
            const wall = MeshBuilder.CreateBox(name, {
                width, height, depth: 0.2,
            }, this.scene);
            wall.position.set(x, y, 5);
            wall.material = wallMaterial;
            wall.checkCollisions = true;
            return wall;
        };
        makeWall("Pared_Sur_Izquierda", 4.1, 3, -2.95, 1.5);
        makeWall("Pared_Sur_Derecha", 4.1, 3, 2.95, 1.5);
        makeWall("Pared_Sur_Sobre_Puerta", 1.8, 0.55, 0, 2.725);

        const wood = new StandardMaterial("Material_Puerta_Madera", this.scene);
        wood.diffuseColor = new Color3(0.28, 0.1, 0.035);
        wood.specularColor = new Color3(0.08, 0.05, 0.03);
        const hinge = new TransformNode("Bisagra_Puerta_Salida", this.scene);
        hinge.position.set(-0.9, 1.25, 5);
        hinge.rotation.y = -Math.PI / 2;
        const door = MeshBuilder.CreateBox("Puerta_Salida", {
            width: 1.75, height: 2.45, depth: 0.12,
        }, this.scene);
        door.parent = hinge;
        door.position.x = 0.875;
        door.material = wood;
        door.checkCollisions = true;

        const frameMaterial = new StandardMaterial("Material_Marco_Puerta", this.scene);
        frameMaterial.diffuseColor = new Color3(0.12, 0.055, 0.02);
        [
            { name: "Marco_Puerta_Izq", width: 0.12, height: 2.6, x: -0.96, y: 1.3 },
            { name: "Marco_Puerta_Der", width: 0.12, height: 2.6, x: 0.96, y: 1.3 },
            { name: "Marco_Puerta_Sup", width: 2.04, height: 0.12, x: 0, y: 2.56 },
        ].forEach((part) => {
            const frame = MeshBuilder.CreateBox(part.name, {
                width: part.width, height: part.height, depth: 0.3,
            }, this.scene);
            frame.position.set(part.x, part.y, 5);
            frame.material = frameMaterial;
            frame.checkCollisions = true;
        });
    }

    private _configurePlayer(player: Mesh, playerAnimations: AnimationGroup[]): void {
        const keys: { [key: string]: boolean } = {};
        let verticalSpeed = 0;
        let grounded = false;
        let currentAnimation = "";

        const findAnimation = (...terms: string[]): AnimationGroup | undefined =>
            playerAnimations.find((group) =>
                terms.some((term) => group.name.toLowerCase().includes(term))
            );
        const animations = {
            idle: findAnimation("idle", "standing"),
            walk: findAnimation("walking", "walk"),
            run: findAnimation("running", "run"),
            jump: findAnimation("walkjump", "jump"),
        };
        playerAnimations.forEach((animation) => animation.stop());

        const setAnimation = (state: "idle" | "walk" | "run" | "jump"): void => {
            const selected = animations[state] || animations.walk || animations.idle;
            if (!selected || selected.name === currentAnimation) return;
            Object.values(animations).forEach((animation) => {
                if (animation && animation !== selected) animation.stop();
            });
            selected.start(state !== "jump", 1, selected.from, selected.to, false);
            currentAnimation = selected.name;
        };
        setAnimation("idle");

        const updateKey = (event: KeyboardEvent, pressed: boolean): void => {
            const key = event.key.toLowerCase();
            keys[key] = pressed;
            if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", "shift", " "].includes(key)) {
                event.preventDefault();
            }
            if (pressed && key === " " && grounded) {
                verticalSpeed = 5.2;
                grounded = false;
                setAnimation("jump");
            }
        };
        const keyDown = (event: KeyboardEvent) => updateKey(event, true);
        const keyUp = (event: KeyboardEvent) => updateKey(event, false);
        const clearKeys = () => Object.keys(keys).forEach((key) => keys[key] = false);
        // Window listeners keep controls working even before the canvas receives a click.
        window.addEventListener("keydown", keyDown, { passive: false });
        window.addEventListener("keyup", keyUp, { passive: false });
        window.addEventListener("blur", clearKeys);
        this.scene.onDisposeObservable.addOnce(() => {
            window.removeEventListener("keydown", keyDown);
            window.removeEventListener("keyup", keyUp);
            window.removeEventListener("blur", clearKeys);
        });

        this.scene.onBeforeRenderObservable.add(() => {
            const dt = Math.min(this.engine.getDeltaTime() / 1000, 0.05);
            const camera = this.scene.activeCamera;
            if (!camera) return;

            // Transfer horizontal mouse look to the collider so camera, body and
            // forward movement keep exactly the same heading.
            const firstPersonCamera = camera as UniversalCamera;
            player.rotation.y += firstPersonCamera.rotation.y;
            firstPersonCamera.rotation.y = 0;
            const forward = camera.getDirection(Vector3.Forward());
            forward.y = 0;
            forward.normalize();
            const right = Vector3.Cross(Vector3.Up(), forward).normalize();
            const direction = Vector3.Zero();
            if (keys.w || keys.arrowup) direction.addInPlace(forward);
            if (keys.s || keys.arrowdown) direction.subtractInPlace(forward);
            if (keys.a || keys.arrowleft) direction.subtractInPlace(right);
            if (keys.d || keys.arrowright) direction.addInPlace(right);

            const moving = direction.lengthSquared() > 0.001;
            const running = moving && keys.shift && !!animations.run;
            if (moving) {
                direction.normalize();
                direction.scaleInPlace((running ? 4 : 2.4) * dt);
            }

            verticalSpeed = Math.max(verticalSpeed + this.scene.gravity.y * dt, -12);
            const requestedY = verticalSpeed * dt;
            const beforeY = player.position.y;
            player.moveWithCollisions(new Vector3(direction.x, requestedY, direction.z));
            const actualY = player.position.y - beforeY;
            grounded = verticalSpeed <= 0 && Math.abs(actualY - requestedY) > 0.001;
            if (grounded) verticalSpeed = -0.2;

            if (!grounded) setAnimation("jump");
            else if (running) setAnimation("run");
            else if (moving) setAnimation("walk");
            else setAnimation("idle");
        });
    }

    private _configureNight(player: Mesh): void {
        const sky = this.scene.getMeshByName("sky");
        if (sky) {
            const nightSky = new StandardMaterial("Material_Cielo_Nocturno", this.scene);
            nightSky.backFaceCulling = false;
            nightSky.disableLighting = true;
            nightSky.diffuseColor = new Color3(0.002, 0.005, 0.025);
            nightSky.emissiveColor = new Color3(0.006, 0.012, 0.055);
            sky.material = nightSky;
        }
        this.scene.lights.forEach((light) => light.dispose());
        const moon = new DirectionalLight("Luz_Luna", new Vector3(-1, -2, -1), this.scene);
        moon.diffuse = new Color3(0.45, 0.58, 0.9);
        moon.intensity = 0.32;
        const shadows = new ShadowGenerator(1024, moon);
        shadows.useBlurExponentialShadowMap = true;
        shadows.blurKernel = 16;
        shadows.addShadowCaster(player);

        [
            { name: "Luz_Sala", pos: [2, 2.5, 1], color: [1, 0.68, 0.38] },
            { name: "Luz_Cocina", pos: [-2, 2.4, -2.5], color: [1, 0.82, 0.6] },
            { name: "Luz_Piso2", pos: [2, 5.2, 1], color: [0.8, 0.84, 1] },
            { name: "Luz_Gradas", pos: [-1.5, 2.8, 0], color: [1, 0.6, 0.3] },
        ].forEach((data) => {
            const light = new PointLight(data.name, Vector3.FromArray(data.pos), this.scene);
            light.diffuse = Color3.FromArray(data.color);
            light.intensity = 0.55;
            light.range = 6;
        });
    }

    private _createWaterAndFire(): void {
        const water = MeshBuilder.CreateGround("Agua_Piscina", { width: 5, height: 3 }, this.scene);
        water.position.set(8, 0.08, 0);
        const waterMaterial = new PBRMaterial("Material_Agua", this.scene);
        waterMaterial.albedoColor = new Color3(0.02, 0.35, 0.5);
        waterMaterial.emissiveColor = new Color3(0, 0.04, 0.08);
        waterMaterial.metallic = 0.15;
        waterMaterial.roughness = 0.05;
        waterMaterial.alpha = 0.62;
        waterMaterial.transparencyMode = PBRMaterial.PBRMATERIAL_ALPHABLEND;
        water.material = waterMaterial;

        const fireRoot = new TransformNode("Fogata_Patio", this.scene);
        fireRoot.position.set(7, 0.2, 4);
        const logMaterial = new StandardMaterial("Material_Lenos", this.scene);
        logMaterial.diffuseColor = new Color3(0.18, 0.06, 0.015);
        [-0.35, 0.35].forEach((rotation, index) => {
            const log = MeshBuilder.CreateCylinder(`Leno_${index + 1}`, {
                height: 1.4, diameter: 0.22,
            }, this.scene);
            log.parent = fireRoot;
            log.rotation.z = Math.PI / 2;
            log.rotation.y = rotation;
            log.material = logMaterial;
        });
        const flameMaterial = new StandardMaterial("Material_Fuego", this.scene);
        flameMaterial.diffuseColor = new Color3(1, 0.22, 0.01);
        flameMaterial.emissiveColor = new Color3(1, 0.25, 0.02);
        const flame = MeshBuilder.CreateSphere("Llama_Fogata", {
            diameter: 0.75, segments: 12,
        }, this.scene);
        flame.parent = fireRoot;
        flame.position.y = 0.55;
        flame.scaling.y = 1.6;
        flame.material = flameMaterial;
        const fireLight = new PointLight("Luz_Fogata", new Vector3(7, 1.1, 4), this.scene);
        fireLight.diffuse = new Color3(1, 0.3, 0.04);
        fireLight.range = 5;
        let time = 0;
        this.scene.onBeforeRenderObservable.add(() => {
            time += this.engine.getDeltaTime() * 0.001;
            const flicker = 1 + Math.sin(time * 9) * 0.06 + Math.sin(time * 14) * 0.03;
            fireLight.intensity = 1.15 * flicker;
            flame.scaling.y = 1.6 * flicker;
        });
    }

    /**
     * Binds the required events for a full experience.
     */
    private _bindEvents(): void {
        window.addEventListener("resize", () => this.engine.resize());
    }
}
