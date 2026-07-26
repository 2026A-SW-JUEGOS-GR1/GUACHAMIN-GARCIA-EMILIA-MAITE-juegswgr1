import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { KeyboardEventTypes } from "@babylonjs/core/Events/keyboardEvents";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";

/**
 * Controlador del personaje en tercera persona.
 * Debe asignarse al mesh raíz del personaje (RobotExpressive).
 * Versión SIN animaciones (personaje estático que se traslada).
 */
export default class PlayerController extends Mesh {

    private walkSpeed: number = 0.06;
    private runSpeed: number = 0.12;
    private rotationSpeed: number = 0.12;

    private keys: { [key: string]: boolean } = {};

    private verticalVelocity: number = 0;
    private gravity: number = -0.02;

    public onStart(): void {
        this.checkCollisions = true;
        this.ellipsoid = new Vector3(0.5, 1, 0.5);
        this.ellipsoidOffset = new Vector3(0, 1, 0);

        this._scene.onKeyboardObservable.add((kbInfo) => {
            const key = kbInfo.event.key.toLowerCase();

            if (kbInfo.type === KeyboardEventTypes.KEYDOWN) {
                this.keys[key] = true;
            }

            if (kbInfo.type === KeyboardEventTypes.KEYUP) {
                this.keys[key] = false;
            }
        });
    }

    public onUpdate(): void {
        const camera = this._scene.activeCamera;

        const forward = camera
            ? camera.getDirection(Vector3.Forward())
            : Vector3.Forward();
        forward.y = 0;
        forward.normalize();

        const right = Vector3.Cross(Vector3.Up(), forward).normalize();

        const isRunning = !!this.keys["shift"];
        const speed = isRunning ? this.runSpeed : this.walkSpeed;

        let move = Vector3.Zero();

        if (this.keys["w"]) move = move.add(forward.scale(speed));
        if (this.keys["s"]) move = move.subtract(forward.scale(speed));
        if (this.keys["a"]) move = move.subtract(right.scale(speed));
        if (this.keys["d"]) move = move.add(right.scale(speed));

        const isMoving = move.length() > 0;

        this.verticalVelocity += this.gravity;
        if (this.verticalVelocity < -0.5) {
            this.verticalVelocity = -0.5;
        }
        move.y = this.verticalVelocity;

        const positionBefore = this.position.y;
        this.moveWithCollisions(move);

        const actualDeltaY = this.position.y - positionBefore;
        if (Math.abs(actualDeltaY - move.y) > 0.0001) {
            this.verticalVelocity = 0;
        }

        if (isMoving) {
            const targetAngle = Math.atan2(move.x, move.z);
            this.rotation.y = this._lerpAngle(this.rotation.y, targetAngle, this.rotationSpeed);
        }
    }

    private _lerpAngle(from: number, to: number, t: number): number {
        let diff = to - from;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        return from + diff * t;
    }
}