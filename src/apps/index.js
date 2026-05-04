import Home from './home';
import Contact from './contact';
import barba from '@barba/core';
import GSAP from 'gsap';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

import  times  from 'lodash/times';
import vertexShader from './glsl/plane-vertex.glsl'
import fragmentShader from './glsl/plane-fragment.glsl'

import BackgroundGrid from './extra/grids';
import _ from '../scss/main.scss'

import texture from '../media/videos/sample-video.mp4'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

import normalizeWheel from 'normalize-wheel';

class App{
    constructor(){
        this.pages = {
            home : new Home(),
            contact : new Contact()
        }
        this.screen = {
            width : window.innerWidth,
            height : window.innerHeight
        }
        this.wheel = {
            current : 0,
            last : 0,
            target : 0
        }
        this.createAjaxNavigation()
        this.createReRender()
        this.createScene()
        this.createRenderer()
        this.createCamera()
        this.createPostProcessing()

        this.createMaterial()
        this.createGeometry()
        this.createBgGrids()
        this.createMesh()

        this.onResize()

        this.createMouseMove()
        this.update()

        this.addEventListeners()

    }
    createAjaxNavigation(){

        const easeIn = (container,done)=> {
            return GSAP.to(container, {
                autoAlpha: 0,
                duration: 1,
                ease: 'none',
                onComplete: ()=> done()
            })
        }

        const  easeOut = (container) => {

            return GSAP.from(container, {
                autoAlpha: 0,
                duration: 1,
                ease: 'none',
            })
        }

       barba.init({
                preventRunning: true,
                transitions: [
                {
                once({ next }) {
                     easeOut(next.container);
                },
                leave({ current }) {
                    const done = this.async();
                    easeIn(current.container, done);
                },
                enter({ next }) {
                     easeOut(next.container);
                }
                }
            ],
            
        })
        
    }

    createReRender(){
        
        barba.hooks.before(() => {
        })
    
        barba.hooks.after(() => {
            this.pages.home.createReRender() 
           
        })
    }
    createScene(){
        this.scene = new THREE.Scene();
        
    }
    createRenderer(){
        this.renderer = new THREE.WebGLRenderer();
        this.renderer.setSize( this.screen.width, this.screen.height );
        document.body.appendChild( this.renderer.domElement );

    }
    createPostProcessing(){

        // 1. Create the HDR Render Target
        const renderTarget = new THREE.WebGLRenderTarget(
            window.innerWidth, 
            window.innerHeight, 
            { 
                type: THREE.HalfFloatType,
                format: THREE.RGBAFormat,
            }
        );

        // 2. Initialize the Composer with the target FIRST
        this.composer = new EffectComposer(this.renderer, renderTarget);

        // 3. Setup Passes
        this.renderPass = new RenderPass(this.scene, this.camera);
        this.composer.addPass(this.renderPass);

        this.bloomPass = new UnrealBloomPass(
            new THREE.Vector2(window.innerWidth, window.innerHeight),
            1,   // strength (start low, not 10)
            0.6,   // radius
            0.4    // threshold (IMPORTANT)/ 🎯 THRESHOLD: Must be 1.0 so ONLY objects > 1.0 glow
        );
        this.composer.addPass(this.bloomPass);

    
        

    }
    createCamera(){
        this.camera = new THREE.PerspectiveCamera( 75, this.screen.width / this.screen.height , 0.1, 1000  );
        this.camera.position.z = 9;
        // this.controls = new OrbitControls(this.camera, this.renderer.domElement)

    }
    createGeometry(){

        this.count = 6;
        this.planeHeight = 1;
        this.totalHeight = (this.planeHeight + this.margin) * (this.count - 1);

        this.planeGroup = new THREE.Group();
        this.scene.add(this.planeGroup);      
        this.geometry = new THREE.PlaneGeometry( 4, 2.5, 20,20 );

    }
    createBgGrids(){
        new BackgroundGrid({
            scene: this.scene,
            camera: this.camera
        })

    }
 
    createMaterial(){

        const video = document.createElement('video');
        video.src = texture;
        video.loop = true;
        video.muted = true;
        video.playsInline = true;
        video.autoplay = true;
        video.play();
        const videoTexture = new THREE.VideoTexture(video);
        

        this.material = new THREE.ShaderMaterial({
            uniforms:{
                uTexture: { value: videoTexture },
                uOpacity: { value: 1},
                uGlow : { value:  5.0},
                uViewportSizes: { value: new THREE.Vector2(this.screen.width , this.screen.height) },
                uTime: { value: 0 },
            },
            vertexShader,
            fragmentShader,
            side:THREE.DoubleSide,
            transparent: true,
            depthWrite: false,
        });
    }
    onResize () {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.camera.updateProjectionMatrix();

        var fov = this.camera.fov * (Math.PI / 180);

        var height = 2 * Math.tan(fov / 2) * this.camera.position.z;
        var width = height * this.camera.aspect;

        this.viewport = {
            height: height,
            width: width
        };
        
    }
    createMesh() {
        this.radius = 5;

        times(this.count, (i) => {
            const mesh = new THREE.Mesh(this.geometry, this.material);

            const angle = (i / this.count) * Math.PI * 2;
            mesh.position.x = Math.cos(angle) * this.radius;
            mesh.position.z = Math.sin(angle) * this.radius;
            mesh.lookAt(0, mesh.position.y, 0);

            this.planeGroup.rotation.z =  (Math.PI / 4) * 0.1
            this.planeGroup.add(mesh);
        });

        const box = new THREE.Box3().setFromObject(this.planeGroup);
        const center = new THREE.Vector3();
        box.getCenter(center);
        this.planeGroup.position.y -= center.y; 
    }
    createMouseMove(){
        this.mouse = {
            x: 0,
            y: 0
        };
        this.baseCameraPosition = new THREE.Vector3(0, 0, 10);
        this.moveStrength = 0.5;

    }
    /**
     * mouse
     */
    onMouseMove(event){

        this.mouse.x = (event.clientX / this.screen.width) * 2 - 1;
        this.mouse.y = -(event.clientY / this.screen.height) * 2 + 1;

    }
    onMouseWheel(event){

        const normalized = normalizeWheel(event);
        this.wheel.target = normalized.pixelY * 0.001;

    }
    update(){
        
        // this.renderer.render( this.scene, this.camera );
        // this.controls.update()


        this.wheel.current = GSAP.utils.interpolate(
            this.wheel.current,
            this.wheel.target,
            0.050
        );

        this.wheel.target = GSAP.utils.interpolate(
            this.wheel.target,
            0,
            0.8
        );

        this.wheel.last = this.wheel.current;

        this.planeGroup.rotation.y += (0.003 + this.wheel.last) // speed
        this.material.uniforms.uTime.value += 0.005 
        
        this.camera.position.x += ((this.baseCameraPosition.x + this.mouse.x * this.moveStrength) - this.camera.position.x) * 0.03;
        this.camera.position.y += ((this.baseCameraPosition.y + this.mouse.y * this.moveStrength) - this.camera.position.y) * 0.03;
        this.composer.render()

        window.requestAnimationFrame(this.update.bind(this))

    }
    addEventListeners(){
        window.addEventListener('resize', this.onResize.bind(this))
        window.addEventListener('mousemove',this.onMouseMove.bind(this))
        window.addEventListener('mousewheel',this.onMouseWheel.bind(this))

    }
}

new App()
