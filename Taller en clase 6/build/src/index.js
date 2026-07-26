"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (_) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Game = void 0;
var core_1 = require("@babylonjs/core");
require("@babylonjs/materials");
require("@babylonjs/loaders/glTF");
var CANNON = require("cannon");
var tools_1 = require("./scenes/tools");
var Game = /** @class */ (function () {
    /**
     * Constructor.
     */
    function Game() {
        this.engine = new core_1.Engine(document.getElementById("renderCanvas"), true);
        this.scene = new core_1.Scene(this.engine);
        this._bindEvents();
        this._loadScene();
    }
    /**
     * Loads the first scene.
     */
    Game.prototype._loadScene = function () {
        return __awaiter(this, void 0, void 0, function () {
            var rootUrl;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        rootUrl = "./scenes/_assets/";
                        core_1.BabylonFileLoaderConfiguration.LoaderInjectedPhysicsEngine = CANNON;
                        return [4 /*yield*/, (0, tools_1.appendScene)(this.scene, rootUrl, "../scene/scene.babylon")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, this._configureHouse()];
                    case 2:
                        _a.sent();
                        this.scene.activeCamera.attachControl(this.engine.getRenderingCanvas(), false);
                        // Render.
                        this.engine.runRenderLoop(function () { return _this.scene.render(); });
                        return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Completes the editor scene at runtime, keeping its house, stairs and robot.
     */
    Game.prototype._configureHouse = function () {
        return __awaiter(this, void 0, void 0, function () {
            var scene, solidName, secondFloor, player, playerAnimations, imported, robotRoot, error_1, fallbackMaterial, camera;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        scene = this.scene;
                        scene.collisionsEnabled = true;
                        scene.gravity = new core_1.Vector3(0, -9.81, 0);
                        scene.clearColor = new core_1.Color4(0.005, 0.008, 0.045, 1);
                        scene.ambientColor = new core_1.Color3(0.015, 0.02, 0.05);
                        solidName = /pared|piso|ground|techo|grada|division/i;
                        scene.meshes.forEach(function (mesh) {
                            if (solidName.test(mesh.name)) {
                                mesh.checkCollisions = true;
                            }
                        });
                        secondFloor = scene.getMeshByName("Segundo_Piso");
                        if (secondFloor) {
                            secondFloor.checkCollisions = false;
                            secondFloor.setEnabled(false);
                            [
                                { name: "Suelo_Piso2_Norte", size: [10, 0.2, 4], pos: [0, 3, -3] },
                                { name: "Suelo_Piso2_Sur", size: [10, 0.2, 4], pos: [0, 3, 3] },
                                { name: "Suelo_Piso2_Este", size: [4, 0.2, 2], pos: [3, 3, 0] },
                                { name: "Suelo_Piso2_Oeste", size: [1.5, 0.2, 2], pos: [-4.25, 3, 0] },
                            ].forEach(function (part) {
                                var slab = core_1.MeshBuilder.CreateBox(part.name, {
                                    width: part.size[0], height: part.size[1], depth: part.size[2],
                                }, scene);
                                slab.position = core_1.Vector3.FromArray(part.pos);
                                slab.material = secondFloor.material;
                                slab.visibility = 1;
                                slab.checkCollisions = true;
                                slab.receiveShadows = true;
                            });
                        }
                        player = core_1.MeshBuilder.CreateBox("PlayerCollider", {
                            width: 0.7, height: 1.8, depth: 0.7,
                        }, scene);
                        player.position.set(2.5, 1.05, 2.5);
                        player.visibility = 0;
                        player.isPickable = false;
                        player.checkCollisions = true;
                        player.ellipsoid = new core_1.Vector3(0.38, 0.9, 0.38);
                        player.ellipsoidOffset = new core_1.Vector3(0, 0, 0);
                        playerAnimations = [];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, core_1.SceneLoader.ImportMeshAsync("", "./scenes/_assets/", "RobotExpressive.glb", scene)];
                    case 2:
                        imported = _a.sent();
                        robotRoot = imported.meshes[0];
                        robotRoot.name = "PlayerRoot";
                        robotRoot.setParent(player);
                        robotRoot.position.set(0, -0.9, 0);
                        robotRoot.rotationQuaternion = null;
                        // RobotExpressive faces +Z in this asset; no 180° correction is needed.
                        robotRoot.rotation.set(0, 0, 0);
                        robotRoot.scaling.setAll(0.3);
                        imported.meshes.forEach(function (mesh) {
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
                        return [3 /*break*/, 4];
                    case 3:
                        error_1 = _a.sent();
                        console.error("No se pudo cargar RobotExpressive.glb:", error_1);
                        console.warn("RobotExpressive no fue encontrado; se usará el collider visible de respaldo.");
                        player.visibility = 0.8;
                        fallbackMaterial = new core_1.StandardMaterial("Material_Player_Respaldo", scene);
                        fallbackMaterial.emissiveColor = new core_1.Color3(0.15, 0.55, 1);
                        player.material = fallbackMaterial;
                        return [3 /*break*/, 4];
                    case 4:
                        camera = new core_1.UniversalCamera("Camara_Primera_Persona", core_1.Vector3.Zero(), scene);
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
                        return [2 /*return*/];
                }
            });
        });
    };
    Game.prototype._configureWallMaterials = function () {
        var texture = new core_1.DynamicTexture("Textura_Pared_Revoque", {
            width: 512, height: 512,
        }, this.scene, false);
        var context = texture.getContext();
        context.fillStyle = "#c9c1b2";
        context.fillRect(0, 0, 512, 512);
        // Soft masonry pattern gives the walls readable scale without external assets.
        context.strokeStyle = "#a89f91";
        context.lineWidth = 5;
        for (var y = 0; y <= 512; y += 64) {
            context.beginPath();
            context.moveTo(0, y);
            context.lineTo(512, y);
            context.stroke();
            var offset = (y / 64) % 2 === 0 ? 0 : 64;
            for (var x = offset; x <= 512; x += 128) {
                context.beginPath();
                context.moveTo(x, y);
                context.lineTo(x, y + 64);
                context.stroke();
            }
        }
        texture.update();
        texture.uScale = 4;
        texture.vScale = 2;
        var material = new core_1.StandardMaterial("Material_Pared_Texturizada", this.scene);
        material.diffuseTexture = texture;
        material.diffuseColor = new core_1.Color3(0.9, 0.88, 0.82);
        material.specularColor = new core_1.Color3(0.06, 0.06, 0.06);
        this.scene.meshes
            .filter(function (mesh) { return /pared|division/i.test(mesh.name); })
            .forEach(function (mesh) {
            mesh.material = material;
        });
    };
    Game.prototype._animateExistingModels = function () {
        // Keep the editor models as inhabitants of the patio and play one
        // non-conflicting animation per imported skeleton.
        var existingRoots = this.scene.meshes.filter(function (mesh) { return mesh.name === "__root__"; });
        existingRoots.forEach(function (root, index) {
            var hasRobotArmature = root.getChildTransformNodes(false)
                .some(function (node) { return /robotarmature/i.test(node.name); });
            root.position.set(index % 2 === 0 ? -2.2 : 2.2, 0, 8);
            if (hasRobotArmature)
                root.scaling.setAll(0.3);
            root.setEnabled(true);
            root.getChildMeshes(false).forEach(function (mesh) {
                mesh.setEnabled(true);
                mesh.isVisible = true;
            });
        });
        var dance = this.scene.animationGroups.find(function (group) { return /^dance$/i.test(group.name); });
        var secondary = this.scene.animationGroups.find(function (group) { return /^animation0$/i.test(group.name); });
        if (dance)
            dance.start(true, 0.85, dance.from, dance.to, false);
        if (secondary)
            secondary.start(true, 0.8, secondary.from, secondary.to, false);
    };
    Game.prototype._createExitDoor = function () {
        var _this = this;
        var originalWall = this.scene.getMeshByName("pared sur");
        if (!originalWall)
            return;
        originalWall.setEnabled(false);
        var wallMaterial = this.scene.getMaterialByName("Material_Pared_Texturizada");
        var makeWall = function (name, width, height, x, y) {
            var wall = core_1.MeshBuilder.CreateBox(name, {
                width: width,
                height: height,
                depth: 0.2,
            }, _this.scene);
            wall.position.set(x, y, 5);
            wall.material = wallMaterial;
            wall.checkCollisions = true;
            return wall;
        };
        makeWall("Pared_Sur_Izquierda", 4.1, 3, -2.95, 1.5);
        makeWall("Pared_Sur_Derecha", 4.1, 3, 2.95, 1.5);
        makeWall("Pared_Sur_Sobre_Puerta", 1.8, 0.55, 0, 2.725);
        var wood = new core_1.StandardMaterial("Material_Puerta_Madera", this.scene);
        wood.diffuseColor = new core_1.Color3(0.28, 0.1, 0.035);
        wood.specularColor = new core_1.Color3(0.08, 0.05, 0.03);
        var hinge = new core_1.TransformNode("Bisagra_Puerta_Salida", this.scene);
        hinge.position.set(-0.9, 1.25, 5);
        hinge.rotation.y = -Math.PI / 2;
        var door = core_1.MeshBuilder.CreateBox("Puerta_Salida", {
            width: 1.75, height: 2.45, depth: 0.12,
        }, this.scene);
        door.parent = hinge;
        door.position.x = 0.875;
        door.material = wood;
        door.checkCollisions = true;
        var frameMaterial = new core_1.StandardMaterial("Material_Marco_Puerta", this.scene);
        frameMaterial.diffuseColor = new core_1.Color3(0.12, 0.055, 0.02);
        [
            { name: "Marco_Puerta_Izq", width: 0.12, height: 2.6, x: -0.96, y: 1.3 },
            { name: "Marco_Puerta_Der", width: 0.12, height: 2.6, x: 0.96, y: 1.3 },
            { name: "Marco_Puerta_Sup", width: 2.04, height: 0.12, x: 0, y: 2.56 },
        ].forEach(function (part) {
            var frame = core_1.MeshBuilder.CreateBox(part.name, {
                width: part.width, height: part.height, depth: 0.3,
            }, _this.scene);
            frame.position.set(part.x, part.y, 5);
            frame.material = frameMaterial;
            frame.checkCollisions = true;
        });
    };
    Game.prototype._configurePlayer = function (player, playerAnimations) {
        var _this = this;
        var keys = {};
        var verticalSpeed = 0;
        var grounded = false;
        var currentAnimation = "";
        var findAnimation = function () {
            var terms = [];
            for (var _i = 0; _i < arguments.length; _i++) {
                terms[_i] = arguments[_i];
            }
            return playerAnimations.find(function (group) {
                return terms.some(function (term) { return group.name.toLowerCase().includes(term); });
            });
        };
        var animations = {
            idle: findAnimation("idle", "standing"),
            walk: findAnimation("walking", "walk"),
            run: findAnimation("running", "run"),
            jump: findAnimation("walkjump", "jump"),
        };
        playerAnimations.forEach(function (animation) { return animation.stop(); });
        var setAnimation = function (state) {
            var selected = animations[state] || animations.walk || animations.idle;
            if (!selected || selected.name === currentAnimation)
                return;
            Object.values(animations).forEach(function (animation) {
                if (animation && animation !== selected)
                    animation.stop();
            });
            selected.start(state !== "jump", 1, selected.from, selected.to, false);
            currentAnimation = selected.name;
        };
        setAnimation("idle");
        var updateKey = function (event, pressed) {
            var key = event.key.toLowerCase();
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
        var keyDown = function (event) { return updateKey(event, true); };
        var keyUp = function (event) { return updateKey(event, false); };
        var clearKeys = function () { return Object.keys(keys).forEach(function (key) { return keys[key] = false; }); };
        // Window listeners keep controls working even before the canvas receives a click.
        window.addEventListener("keydown", keyDown, { passive: false });
        window.addEventListener("keyup", keyUp, { passive: false });
        window.addEventListener("blur", clearKeys);
        this.scene.onDisposeObservable.addOnce(function () {
            window.removeEventListener("keydown", keyDown);
            window.removeEventListener("keyup", keyUp);
            window.removeEventListener("blur", clearKeys);
        });
        this.scene.onBeforeRenderObservable.add(function () {
            var dt = Math.min(_this.engine.getDeltaTime() / 1000, 0.05);
            var camera = _this.scene.activeCamera;
            if (!camera)
                return;
            // Transfer horizontal mouse look to the collider so camera, body and
            // forward movement keep exactly the same heading.
            var firstPersonCamera = camera;
            player.rotation.y += firstPersonCamera.rotation.y;
            firstPersonCamera.rotation.y = 0;
            var forward = camera.getDirection(core_1.Vector3.Forward());
            forward.y = 0;
            forward.normalize();
            var right = core_1.Vector3.Cross(core_1.Vector3.Up(), forward).normalize();
            var direction = core_1.Vector3.Zero();
            if (keys.w || keys.arrowup)
                direction.addInPlace(forward);
            if (keys.s || keys.arrowdown)
                direction.subtractInPlace(forward);
            if (keys.a || keys.arrowleft)
                direction.subtractInPlace(right);
            if (keys.d || keys.arrowright)
                direction.addInPlace(right);
            var moving = direction.lengthSquared() > 0.001;
            var running = moving && keys.shift && !!animations.run;
            if (moving) {
                direction.normalize();
                direction.scaleInPlace((running ? 4 : 2.4) * dt);
            }
            verticalSpeed = Math.max(verticalSpeed + _this.scene.gravity.y * dt, -12);
            var requestedY = verticalSpeed * dt;
            var beforeY = player.position.y;
            player.moveWithCollisions(new core_1.Vector3(direction.x, requestedY, direction.z));
            var actualY = player.position.y - beforeY;
            grounded = verticalSpeed <= 0 && Math.abs(actualY - requestedY) > 0.001;
            if (grounded)
                verticalSpeed = -0.2;
            if (!grounded)
                setAnimation("jump");
            else if (running)
                setAnimation("run");
            else if (moving)
                setAnimation("walk");
            else
                setAnimation("idle");
        });
    };
    Game.prototype._configureNight = function (player) {
        var _this = this;
        var sky = this.scene.getMeshByName("sky");
        if (sky) {
            var nightSky = new core_1.StandardMaterial("Material_Cielo_Nocturno", this.scene);
            nightSky.backFaceCulling = false;
            nightSky.disableLighting = true;
            nightSky.diffuseColor = new core_1.Color3(0.002, 0.005, 0.025);
            nightSky.emissiveColor = new core_1.Color3(0.006, 0.012, 0.055);
            sky.material = nightSky;
        }
        this.scene.lights.forEach(function (light) { return light.dispose(); });
        var moon = new core_1.DirectionalLight("Luz_Luna", new core_1.Vector3(-1, -2, -1), this.scene);
        moon.diffuse = new core_1.Color3(0.45, 0.58, 0.9);
        moon.intensity = 0.32;
        var shadows = new core_1.ShadowGenerator(1024, moon);
        shadows.useBlurExponentialShadowMap = true;
        shadows.blurKernel = 16;
        shadows.addShadowCaster(player);
        [
            { name: "Luz_Sala", pos: [2, 2.5, 1], color: [1, 0.68, 0.38] },
            { name: "Luz_Cocina", pos: [-2, 2.4, -2.5], color: [1, 0.82, 0.6] },
            { name: "Luz_Piso2", pos: [2, 5.2, 1], color: [0.8, 0.84, 1] },
            { name: "Luz_Gradas", pos: [-1.5, 2.8, 0], color: [1, 0.6, 0.3] },
        ].forEach(function (data) {
            var light = new core_1.PointLight(data.name, core_1.Vector3.FromArray(data.pos), _this.scene);
            light.diffuse = core_1.Color3.FromArray(data.color);
            light.intensity = 0.55;
            light.range = 6;
        });
    };
    Game.prototype._createWaterAndFire = function () {
        var _this = this;
        var water = core_1.MeshBuilder.CreateGround("Agua_Piscina", { width: 5, height: 3 }, this.scene);
        water.position.set(8, 0.08, 0);
        var waterMaterial = new core_1.PBRMaterial("Material_Agua", this.scene);
        waterMaterial.albedoColor = new core_1.Color3(0.02, 0.35, 0.5);
        waterMaterial.emissiveColor = new core_1.Color3(0, 0.04, 0.08);
        waterMaterial.metallic = 0.15;
        waterMaterial.roughness = 0.05;
        waterMaterial.alpha = 0.62;
        waterMaterial.transparencyMode = core_1.PBRMaterial.PBRMATERIAL_ALPHABLEND;
        water.material = waterMaterial;
        var fireRoot = new core_1.TransformNode("Fogata_Patio", this.scene);
        fireRoot.position.set(7, 0.2, 4);
        var logMaterial = new core_1.StandardMaterial("Material_Lenos", this.scene);
        logMaterial.diffuseColor = new core_1.Color3(0.18, 0.06, 0.015);
        [-0.35, 0.35].forEach(function (rotation, index) {
            var log = core_1.MeshBuilder.CreateCylinder("Leno_".concat(index + 1), {
                height: 1.4, diameter: 0.22,
            }, _this.scene);
            log.parent = fireRoot;
            log.rotation.z = Math.PI / 2;
            log.rotation.y = rotation;
            log.material = logMaterial;
        });
        var flameMaterial = new core_1.StandardMaterial("Material_Fuego", this.scene);
        flameMaterial.diffuseColor = new core_1.Color3(1, 0.22, 0.01);
        flameMaterial.emissiveColor = new core_1.Color3(1, 0.25, 0.02);
        var flame = core_1.MeshBuilder.CreateSphere("Llama_Fogata", {
            diameter: 0.75, segments: 12,
        }, this.scene);
        flame.parent = fireRoot;
        flame.position.y = 0.55;
        flame.scaling.y = 1.6;
        flame.material = flameMaterial;
        var fireLight = new core_1.PointLight("Luz_Fogata", new core_1.Vector3(7, 1.1, 4), this.scene);
        fireLight.diffuse = new core_1.Color3(1, 0.3, 0.04);
        fireLight.range = 5;
        var time = 0;
        this.scene.onBeforeRenderObservable.add(function () {
            time += _this.engine.getDeltaTime() * 0.001;
            var flicker = 1 + Math.sin(time * 9) * 0.06 + Math.sin(time * 14) * 0.03;
            fireLight.intensity = 1.15 * flicker;
            flame.scaling.y = 1.6 * flicker;
        });
    };
    /**
     * Binds the required events for a full experience.
     */
    Game.prototype._bindEvents = function () {
        var _this = this;
        window.addEventListener("resize", function () { return _this.engine.resize(); });
    };
    return Game;
}());
exports.Game = Game;
//# sourceMappingURL=index.js.map