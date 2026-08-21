/* The page background, as a single WebGL2 fragment shader.

   ── what this is ──────────────────────────────────────────────────────
   A uniform lattice of small grey points, plus a sparse graph drawn INTO
   that lattice: a few nodes where points sit brighter, faint paths between
   them where points are slightly lifted, and a small packet of brightness
   that travels a path now and then.

   That is the product, quietly: AI reads a short list of sources, and a
   few of them carry the weight. The lattice is the corpus, the nodes are
   the sources that get cited, the packets are a retrieval running.

   ── the two failures this design is a reaction to ─────────────────────
   1. A plain uniform dot lattice. Premium and quiet, but it was texture
      rather than an argument — it said nothing about the product, which is
      exactly why it read as "basic".

   2. A full-screen attention-convergence flow field. It carried the
      meaning, but rendered as large soft clouds drifting over the page:
      fancy, complex, and busy. A background sits behind EVERY page of the
      site, so anything that asks to be looked at is wrong by definition.

   The resolution is that the meaning must be carried BY the lattice, not
   by a second visual system laid over it. There are no drawn lines here
   and no separate graphics layer — the graph exists only as brightness
   differences between points that were already there. Adding structure
   this way costs nothing in visual weight.

   ── the rules, unchanged ──────────────────────────────────────────────
     · UNIFORM. Every point is the same size, always. Nothing modulates
       geometry — different-sized dots cluster into visible bands and stop
       reading as a grid. Motion is brightness only.
     · MONOCHROME. No hue in the field. Hierarchy is luminance.
     · QUIET. Low contrast, slow. Atmosphere, never spectacle.

   One fullscreen triangle, one draw call, no textures, no vertex buffers. */

/* Fullscreen triangle from gl_VertexID alone — no attributes, no buffers.
   Drawing 3 vertices covers the viewport with zero setup. */
export const VERT = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export const FRAG = `#version 300 es
precision highp float;

out vec4 fragColor;

uniform vec2  uRes;        // drawing-buffer size in device px
uniform float uTime;       // seconds
uniform vec2  uPointer;    // device px, y-up (flipped on the JS side)
uniform float uPointerAmp; // 0 until the pointer is first seen, then eases in
uniform float uEnergy;     // 0..1 smoothed scroll velocity
uniform float uScroll;     // scroll offset in px, drives lattice drift

/* ── palette ───────────────────────────────────────────────────────────
   Added directly in non-linear sRGB so every value maps 1:1 to the CSS
   colours elsewhere and can be reasoned about in 0-255 terms.

   MONOCHROME. A hue held across a whole surface reads as something laid ON
   the dark rather than belonging to it, and the system already says chrome
   is monochrome with one accent used sparingly. Nudged very slightly cool
   so the greys read as silver, not muddy warm grey. */
/* GROUND must track --bg EXACTLY. The canvas covers the whole viewport, so
   any drift between the two shows as a seam wherever the shader has not
   faded in yet — and on first paint that is the entire page. The lattice
   greys sit on the palette's H=268 as well, so the field reads as part of
   the same material as the interface rather than as a separate grey. */
const vec3  GROUND  = vec3(0.035, 0.043, 0.059); // #090B0F, == --bg
const vec3  DOT_DIM = vec3(0.570, 0.600, 0.670); // the lattice
const vec3  DOT_HOT = vec3(0.815, 0.845, 0.910); // nodes and packets
const vec3  AMBIENT = vec3(0.410, 0.450, 0.560); // wide glows, barely tinted

const float CELL          = 0.0220; // pitch, ~15.8px at a 720px viewport
const float R_DOT         = 0.0580; // CONSTANT. Never modulated.
const float DOT_AMOUNT    = 0.1800;
const float HORIZON_AMOUNT= 0.0450;
const float GRAIN_AMOUNT  = 0.0140;

/* The ambient wave is deliberately gentler than it was when it had to
   carry the whole background on its own. It is now the quiet floor the
   graph sits on; if it swings hard it competes with the packets, and two
   things moving at once is what made the previous version feel busy. */
const float WAVE_LOW      = 0.8000;
const float WAVE_HIGH     = 1.2000;

/* Measured, then pulled down. At the first values a node point peaked at
   139 of 255 — that is 57% of the white body text, which is far too loud
   for something sitting behind every page of the site. These cap it at
   100 while keeping nodes clearly brighter than plain lattice (1.94x) and
   keeping the packet legible where it actually matters. Mean luminance is
   8.9 either way: the nodes are small and local, so their gain barely
   moves the page. */
const float NODE_GAIN     = 0.5000; // points at a source
const float PATH_GAIN     = 0.2600; // points along a path between sources
const float PACKET_GAIN   = 0.8500; // the retrieval travelling a path
const float PACKET_SPEED  = 0.1000; // one traversal per ~10s
const float HOVER_GAIN    = 1.1000; // felt, not watched — see note below

/* Six sources and six paths — a sparse graph, not a mesh. Every extra edge
   is another thing on screen; the point is that FEW sources matter.
   Positions are in a normalised [-1,1] box fitted to the viewport below,
   so the arrangement holds its shape on a phone and on an ultrawide. */
const int NA = 6;
const vec2 ANCHORS[6] = vec2[6](
  vec2(-0.72,  0.34), vec2(-0.16,  0.52), vec2( 0.46,  0.30),
  vec2( 0.78, -0.10), vec2( 0.06, -0.34), vec2(-0.56, -0.20)
);
const int NE = 6;
const ivec2 EDGES[6] = ivec2[6](
  ivec2(0, 1), ivec2(1, 2), ivec2(2, 3),
  ivec2(1, 4), ivec2(4, 5), ivec2(5, 0)
);

float hash(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.53);
  return fract(p.x * p.y);
}

vec2 anchorPos(int i, float asp) {
  return vec2(ANCHORS[i].x * asp * 0.40, ANCHORS[i].y * 0.44);
}

void main() {
  vec2  frag = gl_FragCoord.xy;
  vec2  uv   = frag / uRes;
  float asp  = uRes.x / uRes.y;

  vec2  p = (frag - 0.5 * uRes) / uRes.y;
  float t = uTime;

  vec2 pointer = (uPointer - 0.5 * uRes) / uRes.y;

  /* ── the lattice ─────────────────────────────────────────────────────
     Drift slides continuously with scroll; the grid never snaps. */
  vec2 lp = p + vec2(0.0, uScroll * 0.00010);
  vec2 g  = lp / CELL;
  vec2 id = floor(g);
  vec2 f  = fract(g) - 0.5;

  /* Per-cell values come from the cell CENTRE, not the pixel, so every
     fragment inside one point shares one brightness — a crisp uniform disc
     rather than a smear with a gradient running through it. */
  vec2 cc = (id + 0.5) * CELL;

  /* ── ambient wave ────────────────────────────────────────────────────
     Two slow planar wavefronts. Planar, not radial: no origin, so nothing
     here can be read as a mark, and the brand isn't locked. */
  float w1 = sin(dot(cc, vec2( 0.849,  0.528)) * 5.0 - t * 0.55);
  float w2 = sin(dot(cc, vec2(-0.450,  0.893)) * 3.4 + t * 0.40);
  float wave = (w1 * 0.62 + w2 * 0.38) * 0.5 + 0.5;   // 0..1

  /* ── the graph, expressed by the lattice ─────────────────────────────
     Nodes lift the points around them; paths lift the points lying along
     them; a packet is a short brightening that runs a path end to end.
     Each edge's packet is offset in phase so they never fire together —
     a synchronised set would read as an animation rather than as traffic. */
  float node   = 0.0;
  float path   = 0.0;
  float packet = 0.0;

  for (int i = 0; i < NA; i++) {
    vec2 d = anchorPos(i, asp) - cc;
    node += exp(-dot(d, d) * 260.0);
  }

  for (int e = 0; e < NE; e++) {
    vec2 a  = anchorPos(EDGES[e].x, asp);
    vec2 b  = anchorPos(EDGES[e].y, asp);
    vec2 pa = cc - a;
    vec2 ba = b - a;

    /* distance from the cell to the segment */
    float h  = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    vec2  pr = pa - ba * h;
    float on = exp(-dot(pr, pr) * 900.0);

    path += on;

    float head = fract(t * PACKET_SPEED + float(e) * 0.37);
    packet += on * exp(-pow(h - head, 2.0) * 90.0);
  }

  /* ── cursor ──────────────────────────────────────────────────────────
     Brightness only, never radius. Swelling the points is what made an
     earlier version read as a hard disc chasing the pointer. */
  float cd   = length(cc - pointer);
  float lens = exp(-cd * cd * 5.5) * uPointerAmp;

  /* depth: written as 1.0 - smoothstep(lo, hi, x), NOT smoothstep(hi, lo, x).
     The reversed form is undefined behaviour whenever edge0 >= edge1 — it
     gives the inverted ramp we want on most drivers, which is exactly why
     it survives testing and then renders differently on another GPU. */
  float depth = 1.0 - smoothstep(0.70, 1.95, length(vec2(cc.x * 0.75, cc.y)));

  /* ── draw the point ──────────────────────────────────────────────────
     Antialias from fwidth of the grid coordinate, not of the distance:
     fwidth(length(f)) explodes at cell seams, fwidth(g) is continuous.
     The radius is a constant — the lattice never changes shape. */
  float d    = length(f);
  float aa   = length(fwidth(g)) * 0.75;
  float disc = 1.0 - smoothstep(R_DOT - aa, R_DOT + aa, d);

  float bright = mix(WAVE_LOW, WAVE_HIGH, wave) * depth;
  bright += node   * NODE_GAIN;
  bright += path   * PATH_GAIN;
  bright += packet * PACKET_GAIN;
  bright += lens   * HOVER_GAIN;
  bright += uEnergy * 0.08;

  /* nodes and packets shift the point toward the brighter grey — still
     luminance, still no hue */
  float warm  = clamp(node * 0.9 + packet * 1.1, 0.0, 1.0);
  vec3  dotCol = mix(DOT_DIM, DOT_HOT, warm * 0.75);

  vec3 col = GROUND;
  col += dotCol * disc * bright * DOT_AMOUNT;

  /* horizon glow along the top edge, where the hero sits */
  float horizon = exp(-pow((uv.y - 1.0) * 2.2, 2.0));
  col += AMBIENT * horizon * HORIZON_AMOUNT;

  /* Vignette. x is squashed so the falloff tracks the centre content column
     rather than the viewport corners. */
  float vig = 1.0 - smoothstep(0.30, 1.30, length(vec2(p.x * 0.72, p.y)));
  col *= mix(0.52, 1.0, vig);

  /* Film grain, last. Invisible as texture, but it dithers away the banding
     any smooth dark gradient shows on an 8-bit panel, and it is most of what
     makes the surface read as a material rather than as flat fill. */
  float gr = hash(frag + fract(t) * 137.0);
  col += (gr - 0.5) * GRAIN_AMOUNT;

  fragColor = vec4(col, 1.0);
}`;
