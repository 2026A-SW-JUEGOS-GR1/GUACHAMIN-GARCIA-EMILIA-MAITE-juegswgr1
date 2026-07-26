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
var node_1 = require("@babylonjs/core/node");
var math_vector_1 = require("@babylonjs/core/Maths/math.vector");
var CameraFollow = /** @class */ (function (_super) {
    __extends(CameraFollow, _super);
    function CameraFollow() {
        var _this = _super !== null && _super.apply(this, arguments) || this;
        _this.offset = new math_vector_1.Vector3(0, 3, -6);
        _this.smooth = 0.1;
        return _this;
    }
    CameraFollow.prototype.onStart = function () {
        this.player = this._scene.getMeshByName("RobotExpressive");
    };
    CameraFollow.prototype.onUpdate = function () {
        if (!this.player || !this._scene.activeCamera)
            return;
        var camera = this._scene.activeCamera;
        var desiredPosition = this.player.position.add(this.offset);
        camera.position = math_vector_1.Vector3.Lerp(camera.position, desiredPosition, this.smooth);
        camera.setTarget(this.player.position);
    };
    return CameraFollow;
}(node_1.Node));
exports.default = CameraFollow;
//# sourceMappingURL=camara1.js.map