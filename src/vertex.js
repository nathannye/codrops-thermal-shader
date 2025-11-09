export const vertexShader = `
    varying vec3 vPosition;
    varying vec2 vUv;
    uniform float time;
    
    void main() {
        vPosition = position;
        vUv = uv;
        
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
`;
