
float PI = 3.14159265359;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vEyeVector;



void main() {
     vNormal = normalize(normalMatrix * normal);
    vec4 vPosition = modelViewMatrix * vec4(position, 1.0);
    vEyeVector = normalize(cameraPosition - vPosition.xyz);

    vUv = uv;
    vPosition.z += sin(uv.x * PI) *  0.5;

    gl_Position = projectionMatrix * vPosition;
}