import { AfriCodeComponent, registerComponent } from 'africode/components/base.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export class AfriModelViewer extends AfriCodeComponent {
    constructor() {
        super();
        this.container = null;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.model = null;
    }

    connectedCallback() {
        this.render();
        this.initThree();
    }

    static get observedAttributes() {
        return ['src', 'auto-rotate'];
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (name === 'src' && this.model) {
            // Reload logic would go here
        }
    }

    render() {
        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: block;
                    width: 100%;
                    height: 400px;
                    border-radius: var(--radius-lg);
                    overflow: hidden;
                    background: var(--afri-charcoal);
                    position: relative;
                }
                #container {
                    width: 100%;
                    height: 100%;
                }
                .loader {
                    position: absolute;
                    top: 50%; left: 50%;
                    transform: translate(-50%, -50%);
                    color: var(--afri-gold);
                    font-family: var(--font-logo);
                }
            </style>
            <div id="container"></div>
            <div class="loader">Loading Artifact...</div>
        `;
        this.container = this.shadowRoot.getElementById('container');
    }

    initThree() {
        const width = this.clientWidth || 300;
        const height = this.clientHeight || 400;

        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color('#1e293b'); // Matches afri-charcoal

        // Camera
        this.camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
        this.camera.position.z = 5;

        // Renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(width, height);
        this.container.appendChild(this.renderer.domElement);

        // Lights
        const light = new THREE.AmbientLight(0x404040, 2); // Soft white light
        this.scene.add(light);
        const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
        directionalLight.position.set(1, 1, 1);
        this.scene.add(directionalLight);

        // Controls
        const controls = new OrbitControls(this.camera, this.renderer.domElement);
        controls.enableDamping = true;

        // Initial Geometry (Placeholder if no src)
        const geometry = new THREE.TorusKnotGeometry(1, 0.3, 100, 16);
        const material = new THREE.MeshStandardMaterial({
            color: 0xffb700, // afri-gold
            metalness: 0.5,
            roughness: 0.1
        });
        const cube = new THREE.Mesh(geometry, material);
        this.scene.add(cube);
        this.shadowRoot.querySelector('.loader').style.display = 'none';

        // Animation Loop
        const animate = () => {
            requestAnimationFrame(animate);

            if (this.hasAttribute('auto-rotate')) {
                cube.rotation.x += 0.01;
                cube.rotation.y += 0.01;
            }
            controls.update();
            this.renderer.render(this.scene, this.camera);
        };
        animate();

        // Resize Handler
        const resizeObserver = new ResizeObserver(() => {
            const w = this.clientWidth;
            const h = this.clientHeight;
            this.camera.aspect = w / h;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(w, h);
        });
        resizeObserver.observe(this);
    }
}

registerComponent('af-model-viewer', AfriModelViewer);
