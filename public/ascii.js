/* Turns small drawings into fields of characters.
   Three layers go in: back (sky), mid (rock), act (whatever is alive). Each cell of 2x3 source pixels becomes one character. */
const GLYPHS = ' .:-=+*x%#&8@$', CELL = [2, 3];
const Ascii = (() => {
  const gc = document.createElement('canvas'), gl = gc.getContext('webgl', { preserveDrawingBuffer: true, antialias: false, alpha: true, premultipliedAlpha: true });
  const blank = document.createElement('canvas'); blank.width = blank.height = 2; blank.getContext('2d');
  let U = {}, tex = [], atlases = {}, at = null;
  if (gl) {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; }, p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `precision highp float;
uniform sampler2D uB,uM,uA,uG;uniform vec2 uR,uC,uOut,uCam,uSpr,uPtr;uniform vec3 uBg;uniform float uT,uClear,uTxt;
const float N=${GLYPHS.length}.;
float H(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
vec4 S(sampler2D t,vec2 c){vec4 s=vec4(0.);for(int i=0;i<2;i++)for(int j=0;j<3;j++)s+=texture2D(t,(c*vec2(2.,3.)+vec2(float(i)+.5,float(j)+.5))/uR);return s/6.;}
float G(float i,vec2 f){return texture2D(uG,vec2((floor(i+.01)+f.x)/N,f.y)).a;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,uOut.y-gl_FragCoord.y)/uC,c=floor(p),f=fract(p);
 float near=1.-smoothstep(0.,9.,distance(p*vec2(.7,1.),uPtr*vec2(.7,1.)));
 vec4 a=S(uA,c);vec3 bg=uBg,col=bg;float al=1.;
 if(a.a>(uTxt>.5?.5:.42)){vec3 q=a.rgb/a.a;vec2 k=c-uSpr;float h=H(k+7.),w=H(k+31.);if(w>.93)h=H(k+floor(uT*5.));float l=dot(q,vec3(.3,.6,.1));
  float g=G(clamp(6.+floor(h*4.+l*3.6),6.,13.),f);col=uTxt>.5?mix(mix(bg,q,.58),mix(q,uBg.r>.5?q:vec3(1.),.12),g):uBg.r>.5?mix(q*.9,q+.3,g*.9):mix(mix(bg,q,.46),q*1.2+.1,g);}
 else{vec4 m=S(uM,c);
  if(m.a>.4){vec3 q=m.rgb/m.a;vec2 k=c+uCam;float h=H(k),d=clamp(length(q-bg)*1.45,0.,1.);if(near>.05&&H(k+floor(uT*12.))<near)d=min(1.,d+.35);
   float g=G(clamp(floor(d*8.5+h*2.4-.5),0.,12.),f);col=mix(mix(bg,q,.08),mix(bg,q,.86),g);}
  else{vec4 b=S(uB,c);if(b.a<.05){al=uClear;}else{vec3 q=b.rgb/b.a;vec2 k=c+floor(uCam*.18);float h=H(k),d=clamp(length(q-bg)*.95,0.,1.);if(near>.05&&H(k+floor(uT*12.))<near*.8)d=min(1.,d+.4);
   float g=G(clamp(floor(d*7.+h*1.5-.35),0.,10.),f);col=mix(mix(bg,q,.04),mix(bg,q,.74),g);}}
 }
 gl_FragColor=vec4(col*al,al);}`));
    gl.linkProgram(p); gl.useProgram(p); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['uB', 'uM', 'uA', 'uG', 'uR', 'uC', 'uOut', 'uCam', 'uSpr', 'uPtr', 'uBg', 'uT', 'uClear', 'uTxt']) U[n] = gl.getUniformLocation(p, n);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    for (let i = 0; i < 4; i++) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, i === 3 ? gl.LINEAR : gl.NEAREST], [gl.TEXTURE_MAG_FILTER, i === 3 ? gl.LINEAR : gl.NEAREST]]) gl.texParameteri(gl.TEXTURE_2D, k, v); tex.push(t); }
    ['uB', 'uM', 'uA', 'uG'].forEach((n, i) => gl.uniform1i(U[n], i));
  }
  const atlas = (w, h) => atlases[w + 'x' + h] || (atlases[w + 'x' + h] = (() => { const c = document.createElement('canvas'); c.width = w * GLYPHS.length; c.height = h; const g = c.getContext('2d'); g.font = `700 ${h * 1.12}px "DejaVu Sans Mono",Menlo,Consolas,monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; [...GLYPHS].forEach((s, i) => { g.save(); g.beginPath(); g.rect(i * w, 0, w, h); g.clip(); g.translate(i * w + w / 2, h * (s === '*' ? .62 : .54)); const m = g.measureText('#').width; g.scale(Math.min(1.05, w / m * 1.06), 1); g.fillText(s, 0, 0); g.restore(); }); return c; })());
  /* out: 2d canvas. cw, ch: css size of one character */
  return function (out, { back, mid, act }, { cw, ch, bg, cam = [0, 0], spr = [0, 0], ptr, t = 0, clear = false, txt = false }) {
    const src = act || mid || back, W = src.width, H = src.height, d = Math.min(2, window.devicePixelRatio || 1), pw = Math.max(3, Math.round(cw * d)), ph = Math.max(4, Math.round(ch * d)), ow = Math.ceil(W / 2) * pw, oh = Math.ceil(H / 3) * ph, g = out.getContext('2d');
    if (out.width !== ow || out.height !== oh) { out.width = ow; out.height = oh; }
    if (!gl) { g.imageSmoothingEnabled = false; g.clearRect(0, 0, ow, oh); if (!clear) { g.fillStyle = bg; g.fillRect(0, 0, ow, oh); } for (const l of [back, mid, act]) if (l) g.drawImage(l, 0, 0, ow, oh); return g; }
    if (gc.width < ow || gc.height < oh) { gc.width = Math.max(gc.width, ow); gc.height = Math.max(gc.height, oh); }
    gl.viewport(0, 0, ow, oh); [back, mid, act].forEach((l, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, l || blank); });
    const key = pw + 'x' + ph; if (at !== key) { at = key; gl.activeTexture(gl.TEXTURE3); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas(pw, ph)); }
    const n = parseInt(bg.slice(1), 16); gl.uniform3f(U.uBg, (n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); gl.uniform2f(U.uR, W, H); gl.uniform2f(U.uC, pw, ph); gl.uniform2f(U.uOut, ow, oh); gl.uniform2f(U.uCam, cam[0], cam[1]); gl.uniform2f(U.uSpr, spr[0], spr[1]); gl.uniform2f(U.uPtr, ptr ? ptr[0] : -99, ptr ? ptr[1] : -99); gl.uniform1f(U.uT, t % 1000); gl.uniform1f(U.uClear, clear ? 0 : 1); gl.uniform1f(U.uTxt, txt ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3); g.setTransform(1, 0, 0, 1, 0, 0); if (clear) g.clearRect(0, 0, ow, oh); g.drawImage(gc, 0, gc.height - oh, ow, oh, 0, 0, ow, oh); return g;
  };
})();
