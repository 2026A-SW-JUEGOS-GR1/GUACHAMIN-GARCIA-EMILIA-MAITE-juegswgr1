import { Mesh } from "@babylonjs/core/Meshes/mesh";
/**
 * Controlador del personaje en tercera persona.
 * Debe asignarse al mesh raíz del personaje (RobotExpressive).
 * Versión SIN animaciones (personaje estático que se traslada).
 */
export default class PlayerController extends Mesh {
    private walkSpeed;
    private runSpeed;
    private rotationSpeed;
    private keys;
    private verticalVelocity;
    private gravity;
    onStart(): void;
    onUpdate(): void;
    private _lerpAngle;
}
