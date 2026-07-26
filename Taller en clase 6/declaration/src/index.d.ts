import { Engine, Scene } from "@babylonjs/core";
import "@babylonjs/materials";
import "@babylonjs/loaders/glTF";
export declare class Game {
    /**
     * Defines the engine used to draw the game using Babylon.JS and WebGL.
     */
    engine: Engine;
    /**
     * Defines the scene used to store and draw elements in the canvas.
     */
    scene: Scene;
    /**
     * Constructor.
     */
    constructor();
    /**
     * Loads the first scene.
     */
    private _loadScene;
    /**
     * Completes the editor scene at runtime, keeping its house, stairs and robot.
     */
    private _configureHouse;
    private _configureWallMaterials;
    private _animateExistingModels;
    private _createExitDoor;
    private _configurePlayer;
    private _configureNight;
    private _createWaterAndFire;
    /**
     * Binds the required events for a full experience.
     */
    private _bindEvents;
}
