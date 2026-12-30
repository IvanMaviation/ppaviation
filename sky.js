// Procedural cumulus sky for the home hero: domain-warped fractal noise with
// directional sun lighting, drifting slowly. The CSS gradient behind the canvas
// shows whenever WebGL is unavailable, lost, or not drawn yet.
//
// Navigation safety: the GPU context is released when the page is left (so
// cached pages never pile up contexts), rebuilt when the page comes back, and
// a lost context just hides the canvas instead of leaving a black box.
(function () {
  var canvas = document.getElementById("sky");
  if (!canvas) return;

  var VS = "attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }";
  var FS = [
    "precision mediump float;",
    "uniform vec2 r; uniform float t;",
    "float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }",
    "float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);",
    "  return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), u.x), mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), u.x), u.y); }",
    "float fbm(vec2 p){ float v = 0.0, a = 0.5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);",
    "  for (int i = 0; i < 6; i++){ v += a * noise(p); p = m * p; a *= 0.5; } return v; }",
    "float dens(vec2 p){",
    "  vec2 q = vec2(fbm(p + vec2(0.0, t*0.004)), fbm(p + vec2(5.2, 1.3)));",
    "  return fbm(p + 1.4*q + vec2(t*0.006, 0.0));",
    "}",
    "void main(){",
    "  vec2 uv = gl_FragCoord.xy / r;",
    "  vec2 p = vec2(uv.x * r.x / r.y, uv.y * 1.6) * 1.9 + vec2(t*0.012, 3.0);",
    "  vec3 zen = vec3(0.42, 0.66, 0.92); vec3 hor = vec3(0.86, 0.93, 0.99);",
    "  vec3 sky = mix(hor, zen, pow(clamp(uv.y, 0.0, 1.0), 0.75));",
    "  float sun = exp(-6.0 * distance(uv, vec2(0.95, 1.05)));",
    "  sky += vec3(0.20, 0.17, 0.10) * sun;",
    "  float cover = mix(0.66, 0.44, smoothstep(0.10, 0.95, uv.x)) + 0.06 * (1.0 - uv.y);",
    "  float d = dens(p);",
    "  float c = smoothstep(cover, cover + 0.20, d);",
    "  vec2 sd = normalize(vec2(0.55, 0.85)) * 0.055;",
    "  float d2 = dens(p + sd);",
    "  float lit = clamp(1.0 - (d2 - d) * 7.0, 0.0, 1.0);",
    "  float thick = smoothstep(cover, cover + 0.45, d);",
    "  vec3 shadow = vec3(0.64, 0.71, 0.81);",
    "  vec3 cloud = mix(shadow, vec3(1.0, 0.995, 0.98), lit);",
    "  cloud = mix(cloud, cloud * vec3(0.90, 0.92, 0.96), thick * 0.55);",
    "  cloud += vec3(0.10, 0.09, 0.06) * sun * lit;",
    "  cloud = mix(cloud, hor, 0.25 * (1.0 - uv.y));",
    "  vec3 col = mix(sky, cloud, c);",
    "  col += (hash(gl_FragCoord.xy) - 0.5) / 255.0;",
    "  gl_FragColor = vec4(col, 1.0);",
    "}"
  ].join("\n");

  // Clouds are soft, so render below screen resolution and let the browser
  // scale up: about a quarter of the GPU work of full resolution.
  var SCALE = 0.6;
  var FRAME_MS = 50;   // 20 fps is plenty for a slow drift
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var gl = null, uR = null, uT = null, raf = 0, last = 0, visible = true;
  var t0 = performance.now() - 40000;   // start mid-drift so the first frame looks settled

  function showCanvas(on) { canvas.style.visibility = on ? "visible" : "hidden"; }
  showCanvas(false);

  function init() {
    try {
      gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
    } catch (e) { gl = null; }
    if (!gl || gl.isContextLost()) { gl = null; return false; }
    function sh(type, src) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    }
    try {
      var prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      var buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      var loc = gl.getAttribLocation(prog, "a");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      uR = gl.getUniformLocation(prog, "r");
      uT = gl.getUniformLocation(prog, "t");
    } catch (e) { gl = null; return false; }
    return true;
  }

  function draw(now) {
    if (!gl || gl.isContextLost()) return;
    var w = Math.max(1, Math.round(canvas.clientWidth * SCALE));
    var h = Math.max(1, Math.round(canvas.clientHeight * SCALE));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    gl.uniform2f(uR, w, h);
    gl.uniform1f(uT, (now - t0) / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function loop(now) {
    raf = 0;
    if (!gl) return;
    if (visible && !document.hidden && now - last >= FRAME_MS) { draw(now); last = now; }
    if (!still) raf = requestAnimationFrame(loop);
  }

  function start() {
    if (!gl && !init()) { showCanvas(false); return; }
    // Show the canvas only after the first frame is on it, never an empty or black one.
    draw(performance.now());
    requestAnimationFrame(function () { if (gl && !gl.isContextLost()) showCanvas(true); });
    if (!still && !raf) raf = requestAnimationFrame(loop);
  }

  function stop(release) {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (release && gl) {
      var ext = gl.getExtension("WEBGL_lose_context");
      if (ext) ext.loseContext();
      gl = null;
    }
  }

  var io = null;
  function bind(c) {
    c.addEventListener("webglcontextlost", function (e) {
      e.preventDefault();
      stop(false);
      gl = null;
      showCanvas(false);   // the CSS sky gradient shows instead
    });
    c.addEventListener("webglcontextrestored", function () { start(); });
    if (io) { io.disconnect(); io.observe(c); }
  }
  // A canvas whose context was released can't get a new one, so swap in a fresh element.
  function freshCanvas() {
    var c = canvas.cloneNode(false);
    canvas.parentNode.replaceChild(c, canvas);
    canvas = c;
    showCanvas(false);
    bind(c);
  }

  // Leaving the page: free the GPU context so cached pages don't accumulate them.
  window.addEventListener("pagehide", function () { stop(true); showCanvas(false); });
  // Coming back from the back/forward cache: rebuild on a fresh canvas.
  window.addEventListener("pageshow", function (e) { if (e.persisted) { gl = null; freshCanvas(); start(); } });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop(false);
    else if (gl && !still && !raf) raf = requestAnimationFrame(loop);
  });

  if ("IntersectionObserver" in window) {
    io = new IntersectionObserver(function (e) {
      visible = e[0].isIntersecting;
      if (visible && gl && !still && !raf) raf = requestAnimationFrame(loop);
    });
  }
  bind(canvas);
  if (still) window.addEventListener("resize", function () { draw(performance.now()); });

  start();
})();
