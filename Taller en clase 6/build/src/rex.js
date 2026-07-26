"use strict";
var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
var mesh_1 = require("@babylonjs/core/Meshes/mesh");
var keyboardEvents_1 = require("@babylonjs/core/Events/keyboardEvents");
var math_vector_1 = require("@babylonjs/core/Maths/math.vector");
/**
 * Controlador del personaje en tercera persona.
 * Debe asignarse al mesh raíz del personaje (RobotExpressive).
 * Versión SIN animaciones (personaje estático que se traslada).
 */
var PlayerController = /** @class */ (function (_super) {
    __extends(PlayerController, _super);
    function PlayerController() {
        var _this = _super !== null && _super.apply(this, arguments) || this;
        _this.walkSpeed = 0.06;
        _this.runSpeed = 0.12;
        _this.rotationSpeed = 0.12;
        _this.keys = {};
        _this.verticalVelocity = 0;
        _this.gravity = -0.02;
        return _this;
    }
    PlayerController.prototype.onStart = function () {
        var _this = this;
        this.checkCollisions = true;
        this.ellipsoid = new math_vector_1.Vector3(0.5, 1, 0.5);
        this.ellipsoidOffset = new math_vector_1.Vector3(0, 1, 0);
        this._scene.onKeyboardObservable.add(function (kbInfo) {
            var key = kbInfo.event.key.toLowerCase();
            if (kbInfo.type === keyboardEvents_1.KeyboardEventTypes.KEYDOWN) {
                _this.keys[key] = true;
            }
            if (kbInfo.type === keyboardEvents_1.KeyboardEventTypes.KEYUP) {
                _this.keys[key] = false;
            }
        });
    };
    PlayerController.prototype.onUpdate = function () {
        var camera = this._scene.activeCamera;
        var forward = camera
            ? camera.getDirection(math_vector_1.Vector3.Forward())
            : math_vector_1.Vector3.Forward();
        forward.y = 0;
        forward.normalize();
        var right = math_vector_1.Vector3.Cross(math_vector_1.Vector3.Up(), forward).normalize();
        var isRunning = !!this.keys["shift"];
        var speed = isRunning ? this.runSpeed : this.walkSpeed;
        var move = math_vector_1.Vector3.Zero();
        if (this.keys["w"])
            move = move.add(forward.scale(speed));
        if (this.keys["s"])
            move = move.subtract(forward.scale(speed));
        if (this.keys["a"])
            move = move.subtract(right.scale(speed));
        if (this.keys["d"])
            move = move.add(right.scale(speed));
        var isMoving = move.length() > 0;
        this.verticalVelocity += this.gravity;
        if (this.verticalVelocity < -0.5) {
            this.verticalVelocity = -0.5;
        }
        move.y = this.verticalVelocity;
        var positionBefore = this.position.y;
        this.moveWithCollisions(move);
        var actualDeltaY = this.position.y - positionBefore;
        if (Math.abs(actualDeltaY - move.y) > 0.0001) {
            this.verticalVelocity = 0;
        }
        if (isMoving) {
            var targetAngle = Math.atan2(move.x, move.z);
            this.rotation.y = this._lerpAngle(this.rotation.y, targetAngle, this.rotationSpeed);
        }
    };
    PlayerController.prototype._lerpAngle = function (from, to, t) {
        var diff = to - from;
        while (diff > Math.PI)
            diff -= Math.PI * 2;
        while (diff < -Math.PI)
            diff += Math.PI * 2;
        return from + diff * t;
    };
    return PlayerController;
}(mesh_1.Mesh));
exports.default = PlayerController;
//# sourceMappingURL=rex.js.map