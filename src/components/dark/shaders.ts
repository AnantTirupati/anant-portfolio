/**
 * The room has no lamps. Screens are the only light: the floor shader traces each
 * view ray's mirror bounce against every screen, so reflections show real footage.
 * Colours are handled by hand: decode to linear on read, encode once on output.
 */
const COMMON = /* glsl */ `
precision highp float;
vec3 toLin(vec3 c){ return pow(c, vec3(2.2)); }
vec3 toOut(vec3 c){ return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)); }
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
`;

export const worldVert = /* glsl */ `
varying vec2 vUv; varying vec3 vWorld;
void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }
`;

export const screenFrag = /* glsl */ `
${COMMON}
uniform sampler2D map; uniform float power; uniform float hover; uniform float fade; uniform float blank;
varying vec2 vUv; varying vec3 vWorld;
void main(){
  // Switches on like a lamp: a bright seam opens to full height.
  float open = smoothstep(0.0, 0.7, power);
  float seam = smoothstep(open * 0.5 + 0.012, open * 0.5, abs(vUv.y - 0.5));
  vec3 c = mix(toLin(texture2D(map, vUv).rgb), vec3(0.9075, 0.8672, 0.7969), blank);
  c = c * seam * smoothstep(0.0, 0.25, power) * (1.0 + hover * 0.16);
  c += vec3(0.9) * seam * (1.0 - smoothstep(0.3, 0.7, power)) * step(0.01, power) * 0.5;
  gl_FragColor = vec4(toOut(c * fade + 0.0008), 1.0);
}`;

/** Light spilling past the edges, coloured by whatever is on that part of the screen. */
export const haloFrag = /* glsl */ `
${COMMON}
uniform sampler2D map; uniform vec3 glow; uniform float power; uniform float blank; uniform float clear;
varying vec2 vUv; varying vec3 vWorld;
void main(){
  vec2 p = (vUv - 0.5) * vec2(3.2, 3.6);
  vec2 edge = clamp(p, vec2(-0.5), vec2(0.5));
  float d = length((p - edge) * vec2(1.0, 0.625));
  float jit = hash(gl_FragCoord.xy) * 6.2831;
  vec3 near = vec3(0.0);
  for (float k = 0.0; k < 8.0; k++) {
    float a = jit + k * 2.39996; float r = sqrt((k + 0.5) / 8.0) * (0.16 + d * 0.5);
    near += toLin(textureLod(map, clamp(edge * 0.86 + vec2(cos(a), sin(a)) * r, -0.48, 0.48) + 0.5, 3.0).rgb);
  }
  vec3 c = mix(mix(near / 8.0, glow, 0.35 + 0.5 * smoothstep(0.0, 0.5, d)), glow, blank);
  float fall = 0.42 * exp(-d * 17.0) + 0.13 * exp(-d * 5.0);
  // Fade before the plane ends and before the floor, so nothing shows a hard edge.
  fall *= 1.0 - smoothstep(0.55, 1.5, length(p * vec2(0.95, 0.85)));
  // Close to a screen its glow would fill the view as fog, so it thins out.
  fall *= clear;
  fall *= smoothstep(-0.1, 2.4, vWorld.y) * 0.85 + 0.15 * smoothstep(0.0, 0.3, vWorld.y);
  float g = (hash(gl_FragCoord.yx + 5.0) - 0.5) * 0.0016;
  gl_FragColor = vec4(toOut(max(c * power * fall + g * power, 0.0)) * smoothstep(0.0, 0.004, dot(c, vec3(0.33)) * power * fall), 1.0);
}`;

/** A soft shadow standing behind the name, so it reads over a white screen too. */
export const shadeFrag = /* glsl */ `
precision highp float; varying vec2 vUv; varying vec3 vWorld; uniform float show;
void main(){ float a = 0.62 * (1.0 - smoothstep(0.5, 1.0, vUv.y)) * smoothstep(0.0, 0.35, vUv.y);
  gl_FragColor = vec4(vec3(0.035), a * show); }`;

export const nameFrag = /* glsl */ `
${COMMON}
uniform sampler2D map; uniform vec3 lightPos[7]; uniform vec3 lightCol[7]; uniform vec3 hand; uniform float show;
varying vec2 vUv; varying vec3 vWorld;
void main(){
  float a = texture2D(map, vUv).a;
  if (a < 0.01) discard;
  vec3 l = vec3(1.18, 1.13, 1.05) * (0.8 + 0.4 * vUv.y);
  for (int i = 0; i < 7; i++) { vec3 d = lightPos[i] - vWorld; l += lightCol[i] * 260.0 / (90.0 + dot(d, d)); }
  float h = length((vWorld.xy - hand.xy) * vec2(1.0, 0.8));
  l += vec3(1.0, 0.95, 0.88) * exp(-h * h * 0.35) * 0.75 * hand.z;
  l = 1.0 - exp(-l * 1.35);
  gl_FragColor = vec4(toOut(l), a * show);
}`;

export const floorFrag = /* glsl */ `
${COMMON}
uniform sampler2D tex0; uniform sampler2D tex1; uniform sampler2D tex2; uniform sampler2D tex3;
uniform sampler2D tex4; uniform sampler2D tex5; uniform sampler2D texName;
uniform vec3 lightPos[7]; uniform vec3 lightCol[7]; uniform vec3 sRight[7]; uniform vec3 sNormal[7];
uniform float sPower[7]; uniform vec2 half_; uniform vec3 namePos; uniform vec2 nameHalf; uniform float show;
uniform vec3 hand; uniform vec3 eye; uniform float taps;
varying vec2 vUv; varying vec3 vWorld;

vec3 pick(int i, vec2 uv){
  if (i == 0) return textureLod(tex0, uv, 0.0).rgb; if (i == 1) return textureLod(tex1, uv, 0.0).rgb;
  if (i == 2) return textureLod(tex2, uv, 0.0).rgb; if (i == 3) return textureLod(tex3, uv, 0.0).rgb;
  if (i == 4) return textureLod(tex4, uv, 0.0).rgb; if (i == 5) return textureLod(tex5, uv, 0.0).rgb;
  return vec3(0.956, 0.935, 0.897);
}
void main(){
  vec3 view = vWorld - eye; float dist = length(view); vec3 v = view / dist;
  // Polished concrete: some patches are wet and sharp, others dull.
  float big = noise(vWorld.xz * 0.35) * 0.6 + noise(vWorld.xz * 1.3 + 7.0) * 0.4;
  float rough = mix(0.022, 0.062, smoothstep(0.25, 0.8, big));
  vec2 rip = vec2(noise(vWorld.xz * 3.1), noise(vWorld.xz * 3.1 + 19.0)) - 0.5;
  vec3 n = normalize(vec3(rip.x * 0.006, 1.0, rip.y * 0.03));
  vec3 r = reflect(v, n);
  float fres = 0.16 + 0.84 * pow(1.0 - max(dot(-v, n), 0.0), 4.0);
  float jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  vec3 col = vec3(0.0);
  for (int i = 0; i < 7; i++) {
    vec3 toL = lightPos[i] - vWorld; float d2 = dot(toL, toL);
    float facing = max(dot(-normalize(toL), sNormal[i]), 0.0);
    col += lightCol[i] * (0.05 + 0.03 * big) * (0.1 + facing) * 22.0 / (10.0 + d2);
    float dn = dot(r, sNormal[i]);
    if (dn < -0.001 && sPower[i] > 0.01) {
      float t = dot(toL, sNormal[i]) / dn;
      if (t > 0.0) {
        vec3 h = vWorld + r * t - lightPos[i];
        vec2 q = vec2(dot(h, sRight[i]), h.y) / half_;
        float blur = rough * (1.0 + t * 0.55);
        if (abs(q.x) < 1.0 + blur * 2.0 && abs(q.y) < 1.0 + blur * 3.0) {
          vec3 acc = vec3(0.0);
          for (float k = 0.0; k < 16.0; k++) {
            if (k >= taps) break;
            // Even steps down the smear, nudged per pixel: smooth, without a dot pattern.
            float u = (k + jit) / taps * 2.0 - 1.0;
            vec2 s = q + vec2(sin((k + jit) * 2.39996) * 0.5, u * 2.4) * blur;
            vec2 inb = step(abs(s), vec2(1.0));
            acc += toLin(pick(i, s * 0.5 + 0.5)) * inb.x * inb.y;
          }
          col += acc / taps * sPower[i] * fres * 0.8 * exp(-t * 0.05);
        }
      }
    }
  }
  // The name stands on the floor, so it reflects too.
  if (r.z < -0.001 && show > 0.01) {
    float t = (namePos.z - vWorld.z) / r.z;
    if (t > 0.0) {
      vec3 h = vWorld + r * t - namePos; vec2 q = h.xy / nameHalf; float acc = 0.0;
      for (float k = 0.0; k < 12.0; k++) {
        float u = (k + jit) / 12.0 * 2.0 - 1.0;
        vec2 s = q + vec2(rip.x * 0.006 + sin(k * 2.4) * 0.0015, u * 0.085) * (0.2 + t * 0.5);
        if (abs(s.x) < 1.0 && abs(s.y) < 1.0) acc += textureLod(texName, s * 0.5 + 0.5, 0.0).a;
      }
      col += vec3(0.8, 0.77, 0.72) * acc / 12.0 * fres * 0.5 * show;
    }
  }
  float hd = length(vWorld.xz - vec2(hand.x, namePos.z + 1.0));
  col += vec3(1.0, 0.95, 0.88) * exp(-hd * hd * 0.12) * 0.03 * hand.z * show;
  col *= exp(-dist * 0.022);
  col += (hash(gl_FragCoord.xy + 3.0) - 0.5) * 0.0018;
  gl_FragColor = vec4(toOut(col + 0.0008), 1.0);
}`;

export const dustVert = /* glsl */ `
uniform float time; uniform float size; uniform vec3 lightPos[7]; uniform vec3 lightCol[7];
varying vec3 vCol;
void main(){
  vec3 p = position + vec3(sin(time * 0.11 + position.z), sin(time * 0.17 + position.x * 2.0) * 0.4, cos(time * 0.09 + position.x)) * 0.5;
  vec3 l = vec3(0.0);
  for (int i = 0; i < 7; i++) { vec3 d = lightPos[i] - p; l += lightCol[i] * 7.0 / (6.0 + dot(d, d)); }
  vec4 mv = viewMatrix * vec4(p, 1.0);
  vCol = l * smoothstep(0.6, 3.0, -mv.z);
  gl_PointSize = size * (0.6 + fract(position.x * 7.3)) / max(-mv.z, 0.6);
  gl_Position = projectionMatrix * mv;
}`;
export const dustFrag = /* glsl */ `
precision highp float; varying vec3 vCol;
void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(pow(vCol, vec3(1.0 / 2.2)) * smoothstep(0.5, 0.0, d) * 0.55, 1.0); }`;
