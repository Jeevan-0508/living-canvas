const vertexSource = `#version 300 es
in vec2 a_position;
out vec2 v_uv;
void main() { v_uv = a_position * .5 + .5; gl_Position = vec4(a_position, 0.0, 1.0); }`;

const fragmentSource = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 outColor;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec3 u_palette;
uniform vec2 u_ripples[16];
uniform float u_rippleAge[16];
uniform float u_rippleStrength[16];

float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),mix(hash21(i+vec2(0,1)),hash21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p) { float v=0., a=.5; for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.03+vec2(17.2,9.1);a*=.5;} return v; }
void main() {
  vec2 uv = v_uv; uv.x *= u_resolution.x / u_resolution.y;
  float t=u_time*.045;
  float n=fbm(uv*3.2+vec2(t,-t*.7));
  float n2=fbm(uv*8.0-vec2(t*.3,t*.55));
  float caustic=pow(abs(sin((uv.x+uv.y+n*.18)*19.0+t*1.6)*sin((uv.x-uv.y+n2*.13)*15.0-t)),5.0);
  float ripple=0.;
  for(int i=0;i<16;i++){ float age=u_rippleAge[i]; if(age>0.0){float d=distance(uv,u_ripples[i]); float ring=exp(-abs(d-age*.105)*42.0)*max(0.0,1.0-age/3.8); ripple += ring*u_rippleStrength[i];} }
  float depth=smoothstep(.04,.92,uv.y);
  vec3 deep=mix(vec3(.015,.12,.115),vec3(.02,.24,.20),n*.8+uv.y*.25);
  deep += u_palette*.05;
  vec3 color=deep + caustic*(vec3(.20,.52,.39)+u_palette*.12)*(.13+.12*n2) + ripple*vec3(.18,.42,.33);
  float glint=pow(max(0.,sin((uv.x*2.1-uv.y*1.2+t)*8.0+n*4.)),26.0)*.24;
  color += glint*vec3(1.0,.83,.56);
  color *= 1.0-depth*.08;
  outColor=vec4(color,1.0);
}`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
  return shader;
}

export function createWaterRenderer(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, premultipliedAlpha: false });
  if (!gl) return { supported: false, resize() {}, render() {} };
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vertexSource));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragmentSource));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'a_position');
  const uniforms = { time: gl.getUniformLocation(program, 'u_time'), resolution: gl.getUniformLocation(program, 'u_resolution'), palette: gl.getUniformLocation(program, 'u_palette'), ripples: gl.getUniformLocation(program, 'u_ripples'), ages: gl.getUniformLocation(program, 'u_rippleAge'), strengths: gl.getUniformLocation(program, 'u_rippleStrength') };
  return {
    supported: true,
    gl,
    resize(width, height, dpr = 1) { canvas.width = Math.floor(width*dpr); canvas.height = Math.floor(height*dpr); gl.viewport(0, 0, canvas.width, canvas.height); },
    render(time, sim, palette = [0.1, .34, .27]) {
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1f(uniforms.time, time);
      gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
      gl.uniform3fv(uniforms.palette, palette);
      const positions = new Float32Array(32); const ages = new Float32Array(16); const strengths = new Float32Array(16);
      sim.ripples.slice(-16).forEach((ripple, i) => { positions[i*2] = ripple.x; positions[i*2+1] = 1-ripple.y; ages[i] = ripple.age; strengths[i] = ripple.strength; });
      gl.uniform2fv(uniforms.ripples, positions); gl.uniform1fv(uniforms.ages, ages); gl.uniform1fv(uniforms.strengths, strengths);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}
