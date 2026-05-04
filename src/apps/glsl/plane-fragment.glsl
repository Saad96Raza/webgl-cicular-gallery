uniform sampler2D uTexture;
uniform float uTime;
varying vec2 vUv;

float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

vec2 rotate(vec2 uv, float angle) {
    float s = sin(angle);
    float c = cos(angle);
    return vec2(c * uv.x - s * uv.y, s * uv.x + c * uv.y);
}

// 🎯 BORDER MASK
float planeBorder(vec2 uv, float thickness) {
    float left   = step(thickness, uv.x);
    float right  = step(thickness, 1.0 - uv.x);
    float bottom = step(thickness, uv.y);
    float top    = step(thickness, 1.0 - uv.y);

    return left * right * bottom * top;
}

void main() {
    vec2 uv = vUv;

    // 1. TEXTURE
    vec4 texColor = texture2D(uTexture, uv);

    // 2. LUMINANCE
    float lum = dot(texColor.rgb, vec3(0.299, 0.587, 0.114));

    // 3. MATRIX COLOR BASE (NO GLOW HERE)
    vec3 neon = vec3(0.0039, 0.5608, 0.4039); // #6df4ce

    vec3 baseColor = mix(neon * 0.03, neon, lum);
    baseColor = mix(baseColor, neon * 0.2, lum * lum);

    // 4. HALFTONE
    float dotDensity = 75.0;
    vec2 rotatedUv = rotate(uv, 0.7854);

    vec2 grid = fract(rotatedUv * dotDensity) - 0.5;
    float dist = length(grid);

    float noise = hash(floor(rotatedUv * dotDensity) + fract(uTime)) - 0.5;

    float dotSize = mix(0.25, 0.5, lum) + noise * 0.1;

    float halftone = step(dist, dotSize);

    vec3 finalColor = baseColor * halftone;

    // 5. SCANLINES
    float scanline = sin(uv.y * 180.0 - uTime * 10.0) * 0.1 + 0.9;
    finalColor *= scanline;

    // 6. FLICKER
    float flicker = sin(uTime * 20.0 + uv.y * 10.0) * 0.05 + 0.95;
    finalColor *= flicker;

    // 7. GRAIN
    float grain = hash(uv + fract(uTime));
    finalColor += (grain - 0.5) * 0.08;

    // =====================================================
    // 🔥 REAL EMISSIVE BORDER (BLOOM SOURCE)
    // =====================================================

    float inside = planeBorder(uv, 0.0040);
    float edge = 1.0 - inside;

    // 🔥 IMPORTANT: HIGH BRIGHTNESS FOR BLOOM
    vec3 borderEmission = vec3(0.0, 1.5, 0.6) * edge;

    finalColor += borderEmission;

    // 8. OUTPUT
    gl_FragColor = vec4(finalColor, texColor.a);
}