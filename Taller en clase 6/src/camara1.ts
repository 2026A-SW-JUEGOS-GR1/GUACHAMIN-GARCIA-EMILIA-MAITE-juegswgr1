import { Node } from "@babylonjs/core/node";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";

export default class CameraFollow extends Node {

    private player: any;
    private offset: Vector3 = new Vector3(0, 3, -6);
    private smooth: number = 0.1;

    public onStart(): void {
        this.player = this._scene.getMeshByName("RobotExpressive");
    }

    public onUpdate(): void {

        if (!this.player || !this._scene.activeCamera) return;

        const camera = this._scene.activeCamera;

        const desiredPosition = this.player.position.add(this.offset);

        camera.position = Vector3.Lerp(
            camera.position,
            desiredPosition,
            this.smooth
        );

        (camera as any).setTarget(this.player.position);
    }
}