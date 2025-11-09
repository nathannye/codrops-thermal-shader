import { PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import Post from './post';
import TextEffect from './text-effect';

class Stage {
  constructor() {
    this.element = document.querySelector('#app');
    this.screen = {
      x: window.innerWidth,
      y: window.innerHeight,
      dpr: 2,
    };

    this.init();
    this.listeners();
    this.render();
  }

  listeners() {
    window.addEventListener('resize', this.resize.bind(this));
  }

  init() {
    this.renderer = new WebGLRenderer({
      antialias: true,
    });

    this.element.appendChild(this.renderer.domElement);

    this.renderer.setClearColor(0x000000, 1);
    this.renderer.setPixelRatio(this.screen.dpr);

    this.camera = new PerspectiveCamera(
      45,
      this.screen.x / this.screen.y,
      0.1,
      1000
    );

    this.textEffect = new TextEffect();
    this.scene = new Scene();
    this.scene.add(this.textEffect);

    this.composer = new Post(this.renderer, this.scene, this.camera);

    this.resize();
  }

  resize() {
    this.screen = {
      x: window.innerWidth,
      y: window.innerHeight,
      dpr: Math.min(window.devicePixelRatio, 2),
    };

    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.screen.x, this.screen.y);
    this.composer.setSize(this.screen.x, this.screen.y);
  }

  render(time) {
    requestAnimationFrame(this.render.bind(this));
    this.composer.render();
    this.textEffect.render(time);
  }

  destroy() {
    this.renderer.dispose();
  }
}

new Stage();
