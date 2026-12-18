import rays from "../../assets/rays.png";
import dust from "../../assets/dust.webp";

// Intersections are precomputed by scripts/render-orbit.mjs. The gas
// advances in the plane of the disk before each lensed image is sampled.
const fragment = `
precision highp float;
uniform sampler2D paths, grain;
uniform float tilt, longitude, phase;
varying vec2 p;
const float pi = 3.14159265;

float emission(float radial, float az, float u) {
  // Keplerian angular speed scales as r^(-3/2). Two overlapping samples
  // limit shear in the turbulence without restarting the disk each cycle.
  float invRadius = clamp(6.0 * u, 0.0, 1.0);
  float turns = 2.4 * invRadius * sqrt(invRadius);
  float a = phase - .5;
  float b = fract(phase + .5) - .5;
  float weight = .5 - .5 * cos(2. * pi * phase);
  float angle = az / (2. * pi);
  float g1 = texture2D(grain, vec2(radial, angle - turns * a)).r;
  float g2 = texture2D(grain, vec2(radial, angle - turns * b + .37)).r;
  // Bright filaments move with the flow. Their orbital periods divide
  // the cycle exactly so the highlights pass through the seam smoothly.
  float orbit = 2. * pi * phase;
  float inner = cos(az - 2.*orbit + 5.*radial);
  float outer = cos(az - orbit + 7.*radial);
  float wave = mix(inner, outer, smoothstep(.04, .42, radial));
  float filament = pow(.5 + .5 * wave, 6.);
  return 15.875 * mix(g2*g2, g1*g1, weight) * (.82 + .96 * filament);
}

void main() {
  float d = max(length(p), .00001);
  float a = atan(tilt * d, p.y);
  float az = atan(sin(a) * p.x / d, cos(a)) + longitude;
  float x = (1. + sign(d - 1.) * sqrt(abs(d - 1.))) / 3.;
  float flux = 0.;
  float halo = 0.;
  float gain = 1.;
  for (int i=0; i<3; i++) {
    vec2 uv = vec2(x, (a / pi + float(i)) / 3.);
    uv = (uv * vec2(1023.,511.) + .5) / vec2(1024.,512.);
    vec2 encoded = texture2D(paths, uv).rg;
    float u = dot(encoded, vec2(256.,1.)) / 514.;
    float r = 1. / max(u,.001);
    float t = (log(r) - log(6.)) / log(29./6.);
    float g = emission(t, az, u);
    float power = gain * pow(6.5 / max(6.,r),2.7);
    float falloff = smoothstep(0.,15.,29.-r);
    flux += power * falloff * smoothstep(6.,6.85,r) * (g*1.25 + .47);
    halo += power * falloff * smoothstep(3.,8.,r);
    gain *= .68;
    az += pi;
  }
  float ring = abs(d-1.);
  float light = (flux + .28 * halo) * (1.-.42*p.x/d);
  light += .42*exp(-ring*185.) + .05*exp(-ring*9.);
  light += .06*exp(-abs(p.y)*2.2) * exp(-abs(d-1.75)*1.35);
  gl_FragColor = vec4(vec3(.992,.988,.94)*(1.-exp(-light*vec3(2.28,1.04,.55))), 1.);
}`;

export function prepareDisk(canvas: HTMLCanvasElement, ready: () => void) {
  const gl = canvas.getContext("webgl", { antialias: false, depth: false, alpha: false });
  if (!gl) return;
  const program = gl.createProgram();
  const vertex = `
    attribute vec2 position;
    varying vec2 p;
    void main() {
      gl_Position = vec4(position,0.,1.);
      p = position * vec2(4.6875,-3.);
    }`;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  const tilt = gl.getUniformLocation(program, "tilt");
  const longitude = gl.getUniformLocation(program, "longitude");
  const phase = gl.getUniformLocation(program, "phase");
  const textures: WebGLTexture[] = [];
  let loaded = false,
    disposed = false;
  function lost() {
    loaded = false;
    canvas.style.opacity = "0";
  }
  canvas.addEventListener("webglcontextlost", lost);
  const images = [rays, dust].map((src) => {
    const img = new Image();
    img.src = src;
    return img;
  });
  Promise.all(images.map((img) => img.decode()))
    .then(() => {
      if (disposed || gl.isContextLost()) return;
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      images.forEach((img, i) => {
        const texture = gl.createTexture();
        textures.push(texture);
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, i ? gl.REPEAT : gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, i ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
        if (i) gl.generateMipmap(gl.TEXTURE_2D);
        gl.uniform1i(gl.getUniformLocation(program, i ? "grain" : "paths"), i);
      });
      // Compile the first draw while the original artwork is on screen.
      gl.viewport(0, 0, 1, 1);
      gl.uniform1f(tilt, 0.135);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      loaded = true;
      ready();
    })
    .catch(lost);
  return {
    draw(pitch: number, yaw: number, seconds: number) {
      if (!loaded) return;
      if (canvas.style.opacity !== "1") canvas.style.opacity = "1";
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(tilt, Math.tan(pitch));
      gl.uniform1f(longitude, yaw);
      gl.uniform1f(phase, (seconds % 24) / 24);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      disposed = true;
      canvas.removeEventListener("webglcontextlost", lost);
      gl.deleteBuffer(buffer);
      textures.forEach((texture) => gl.deleteTexture(texture));
      gl.deleteProgram(program);
    },
  };
}
