// BackgroundGrid.js
// Vanilla Three.js version of the React Fiber custom cylindrical sci-fi grid

import * as THREE from "three";
import gridVertex from '../glsl/grid-vertex.glsl'
import gridFragment from '../glsl/grid-fragment.glsl'


export default class BackgroundGrid {
    constructor({scene, camera}) {
        this.scene = scene;
        this.camera = camera;

        // SETTINGS
        this.settings = {
            cylinderRadius: 32,
            cylinderHeight: 90,

            gridSize: 0.45,
            subdivisions: 2,
            tileX: 17,
            tileY: 5,

            majorLineWidth: 0.005,
            minorLineWidth: 0.004,
            dotSize: 0.015,

            majorLineColor: "#6df4ce",
            minorLineColor: "#6df4ce",
            dotColor: "#6df4ce",

            majorLineOpacity: 0.56,
            minorLineOpacity: 0.24,
            dotOpacity: 1.0,

            horizontalFade: 0.10,
            horizontalFadeSoftness: 0.70,

            bgColor: "#015a2e",
            bgOpacity: 0.4
        };

        this.createGrid();
    }

    createGrid() {
        const geometry = new THREE.CylinderGeometry(
            this.settings.cylinderRadius,
            this.settings.cylinderRadius,
            this.settings.cylinderHeight,
            64,
            1,
            true
        );

        this.uniforms = {
            uGridSize: { value: this.settings.gridSize },
            uSubdivisions: { value: this.settings.subdivisions },
            uMajorLineWidth: { value: this.settings.majorLineWidth },
            uMinorLineWidth: { value: this.settings.minorLineWidth },
            uDotSize: { value: this.settings.dotSize },

            uMajorLineColor: { value: new THREE.Color(this.settings.majorLineColor) },
            uMinorLineColor: { value: new THREE.Color(this.settings.minorLineColor) },
            uDotColor: { value: new THREE.Color(this.settings.dotColor) },

            uMajorLineOpacity: { value: this.settings.majorLineOpacity },
            uMinorLineOpacity: { value: this.settings.minorLineOpacity },
            uDotOpacity: { value: this.settings.dotOpacity },

            uBgColor: { value: new THREE.Color(this.settings.bgColor) },
            uBgOpacity: { value: this.settings.bgOpacity },

            uTileX: { value: this.settings.tileX },
            uTileY: { value: this.settings.tileY },

            uHorizontalFade: { value: this.settings.horizontalFade },
            uHorizontalFadeSoftness: { value: this.settings.horizontalFadeSoftness }
        };

        const material = new THREE.ShaderMaterial({
            vertexShader: gridVertex,
            fragmentShader: gridFragment,
            uniforms: this.uniforms,
            side: THREE.BackSide,
            transparent: true,
            depthWrite: false,
            toneMapped: false
        });

        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.renderOrder = -1;
        this.scene.add(this.mesh);
    }

    
}