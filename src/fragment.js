export const fragmentShader = `
    varying vec3 vPosition;
    varying vec2 vUv;
    
    uniform int colorCount;
    uniform float time;
    uniform vec3 colors[16];
    uniform float colorStops[16]; // declare an array
    uniform sampler2D textTexture; // declare the sdf texture

    // Perlin functions
    vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
    float snoise(vec3 v) {
        const vec2  C = vec2(1.0/6.0, 1.0/3.0);
        const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);
        vec3 i  = floor(v + dot(v, C.yyy) );
        vec3 x0 =   v - i + dot(i, C.xxx) ;
        vec3 g = step(x0.yzx, x0.xyz);
        vec3 l = 1.0 - g;
        vec3 i1 = min( g.xyz, l.zxy );
        vec3 i2 = max( g.xyz, l.zxy );
        vec3 x1 = x0 - i1 + 1.0 * C.xxx;
        vec3 x2 = x0 - i2 + 2.0 * C.xxx;
        vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;
        i = mod289(i);
        vec4 p = permute( permute( permute(
                            i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
                        + i.y + vec4(0.0, i1.y, i2.y, 1.0 ))
                        + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
        float n_ = 1.0/7.0; // N=7
        vec3  ns = n_ * D.wyz - D.xzx;
        vec4 j = p - 49.0 * floor(p * ns.z * ns.z);  // mod(p,7*7)
        vec4 x_ = floor(j * ns.z);
        vec4 y_ = floor(j - 7.0 * x_ );    // mod(j,N)
        vec4 x = x_ *ns.x + ns.y;
        vec4 y = y_ *ns.x + ns.y;
        vec4 h = 1.0 - abs(x) - abs(y);
        vec4 b0 = vec4( x.xy, y.xy );
        vec4 b1 = vec4( x.zw, y.zw );
        vec4 s0 = floor(b0)*2.0 + 1.0;
        vec4 s1 = floor(b1)*2.0 + 1.0;
        vec4 sh = -step(h, vec4(0.0));
        vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
        vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;
        vec3 p0 = vec3(a0.xy,h.x);
        vec3 p1 = vec3(a0.zw,h.y);
        vec3 p2 = vec3(a1.xy,h.z);
        vec3 p3 = vec3(a1.zw,h.w);
        vec4 norm = 1.79284291400159 - 0.85373472095314 *
            vec4( dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3) );
        p0 *= norm.x;
        p1 *= norm.y;
        p2 *= norm.z;
        p3 *= norm.w;
        vec4 m = max(0.6 - vec4( dot(x0,x0), dot(x1,x1),
                                dot(x2,x2), dot(x3,x3) ), 0.0);
        return 42.0 * dot( m*m*m, vec4( dot(p0,x0), dot(p1,x1),
                                        dot(p2,x2), dot(p3,x3) ) );
    }

    // Turn a uv into a repeatable pseudo-random number in [0, 1]
    float hash12(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
    }

    // Quantized dither in [-1, 1], controlled by a grid scale
    float randomDither(vec2 uv, float scale) {
        return (hash12(floor(uv * scale)) - 0.5) * 2.0; // Range: -1 to 1
    }

    vec3 mappedColor(float t) {
        // Clamp input to valid range
        t = clamp(t, 0.0, 1.0);

        float dither = randomDither(vUv, 900.0) * 0.07; // Small dither amount
        float ditherWeight = 0.6 + sin(time) * 0.1;
        float ditherComposite = dither * ditherWeight;

        t = clamp(t + dither, 0.0, 1.0);

        // Find which color segment we're in
        int segmentIndex = 0;
        for (int j = 0; j < colorCount - 1; ++j) {
            if (j >= colorCount - 1) break; // Safety check
            
            float currentStop = colorStops[j];
            float nextStop = colorStops[j + 1];
            
            if (t >= currentStop && t <= nextStop) {
                segmentIndex = j;
                break;
            }
        }
        
        // Get the two colors to interpolate between
        int nextIndex = min(segmentIndex + 1, colorCount - 1);
        vec3 colorA = colors[segmentIndex];
        vec3 colorB = colors[nextIndex];
        
        // Calculate interpolation factor within this segment
        float stopA = colorStops[segmentIndex];
        float stopB = colorStops[nextIndex];
        float segmentRange = max(stopB - stopA, 0.0001); // Prevent division by zero
        float localT = (t - stopA) / segmentRange;
        
        // Linear interpolation between the two colors
        return mix(colorA, colorB, clamp(localT, 0.0, 1.0));
    }

    void main() {
        vec4 textColor = texture2D(textTexture, vUv);
        float textMask = 1.0 - textColor.a; // Black text becomes 1.0, white bg becomes 0.0
        
        // Only render if we're on text
        if (textMask < 0.5) {
            discard;
        }
        
        float mod = sin(time);
        vec2 noiseUv = vUv * 3.0;

        vec3 noisePos = vec3(noiseUv, mod);
        float n = snoise(noisePos);

        vec3 color = mappedColor(n); // Get the color based on noise value
    
        gl_FragColor = vec4(color, textMask);
    }
`;
