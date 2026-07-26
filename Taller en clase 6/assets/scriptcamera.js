scene.registerBeforeRender(() => {
    const player = scene.getMeshByName("RobotExpressive");
    const camera = scene.activeCamera;

    if (!player || !camera) return;

    const desiredPosition = player.position.add(new BABYLON.Vector3(0, 3, -6));

    camera.position = BABYLON.Vector3.Lerp(
        camera.position,
        desiredPosition,
        0.1
    );

    camera.setTarget(player.position);
});