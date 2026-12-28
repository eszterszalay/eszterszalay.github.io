// Desktop-only background distortion, initialized on the first pointer movement.
export function initHeroWave(hero) {
  const desktop = matchMedia('(min-width: 900px) and (hover: hover) and (pointer: fine)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let ready = false;
  let canvas, gl, program, locations, observer, texture;
  let initializing = false;
  let lost = false;
  let visible = true;
  let over = false;
  let frame = 0;
  let amount = 0;
  let x = 0, y = 0, targetX = 0, targetY = 0;
  let lastTime = 0;

  const allowed = () => desktop.matches && !reducedMotion.matches;
  const schedule = () => {
    if (!frame && ready && !lost && visible && !document.hidden && allowed()) {
      frame = requestAnimationFrame(draw);
    }
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
  };
  const reset = () => {
    stop();
    amount = 0;
    hero.classList.remove('hero-wave-active');
    if (canvas) canvas.hidden = true;
  };
  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error('Shader unavailable');
    return shader;
  };
  const resize = () => {
    if (!canvas) return;
    const size = getComputedStyle(hero, '::before');
    const width = hero.clientWidth;
    const height = parseFloat(size.height);
    const scale = Math.min(devicePixelRatio || 1, 1.25, 1920 / width);
    canvas.style.height = `${height}px`;
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    if (ready && allowed()) schedule();
  };
  function draw(time) {
    frame = 0;
    if (!allowed() || document.hidden || !visible || lost) { reset(); return; }
    const delta = lastTime ? Math.min(time - lastTime, 50) : 16.7;
    lastTime = time;
    const blend = 1 - Math.exp(-delta / 65);
    const targetAmount = over ? 1 : 0;
    amount += (targetAmount - amount) * blend;
    x += (targetX - x) * blend;
    y += (targetY - y) * blend;
    const width = hero.clientWidth;
    const height = parseFloat(canvas.style.height);
    const imageHeight = width * texture.height / texture.width;
    const offset = parseFloat(getComputedStyle(hero).getPropertyValue('--hero-wave-offset')) || 0;
    const imageTop = height - imageHeight + offset;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(locations.size, width, height);
    gl.uniform2f(locations.mouse, x, y);
    gl.uniform2f(locations.image, imageHeight, imageTop);
    gl.uniform1f(locations.amount, amount);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    canvas.hidden = false;
    hero.classList.add('hero-wave-active');
    const unsettled = Math.abs(targetAmount - amount) > .002 || Math.abs(targetX - x) + Math.abs(targetY - y) > .2;
    if (unsettled) schedule();
    else {
      lastTime = 0;
      if (!over) reset();
    }
  }

  async function initialize() {
    if (initializing || ready || lost || !allowed()) return;
    initializing = true;
    canvas = document.createElement('canvas');
    canvas.className = 'hero-wave-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.hidden = true;
    hero.prepend(canvas);
    try {
      gl = canvas.getContext('webgl', { alpha:false, antialias:false, depth:false, stencil:false, powerPreference:'low-power' });
      if (!gl) throw Error('WebGL unavailable');
      const vertex = compile(gl.VERTEX_SHADER, 'attribute vec2 a_position; varying vec2 uv; void main(){ uv=(a_position+1.0)*0.5; gl_Position=vec4(a_position,0.0,1.0); }');
      const fragment = compile(gl.FRAGMENT_SHADER, `
        precision highp float;
        varying vec2 uv;
        uniform sampler2D u_texture;
        uniform vec2 u_size, u_mouse, u_image;
        uniform float u_amount;
        void main(){
          vec2 point=vec2(uv.x*u_size.x,(1.0-uv.y)*u_size.y);
          vec2 distance=point-u_mouse;
          float radius=95.0;
          float falloff=exp(-dot(distance,distance)/(radius*radius));
          vec2 bent=point-distance*(0.42*u_amount*falloff)
            +vec2(-distance.y,distance.x)*(0.12*u_amount*falloff);
          vec2 imageUV=vec2(bent.x/u_size.x,(bent.y-u_image.y)/u_image.x);
          if(imageUV.x<0.0||imageUV.x>1.0||imageUV.y<0.0||imageUV.y>1.0)
            gl_FragColor=vec4(0.035294,0.074510,0.145098,1.0);
          else gl_FragColor=texture2D(u_texture,imageUV);
        }`);
      program = gl.createProgram();
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error('Program unavailable');
      gl.useProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
      const position = gl.getAttribLocation(program, 'a_position');
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      locations = {
        size:gl.getUniformLocation(program, 'u_size'),
        mouse:gl.getUniformLocation(program, 'u_mouse'),
        image:gl.getUniformLocation(program, 'u_image'),
        amount:gl.getUniformLocation(program, 'u_amount'),
      };
      const cover = getComputedStyle(hero).getPropertyValue('--hero-cover').trim();
      const match = cover.match(/^url\(["']?(.*?)["']?\)$/);
      if (!match) throw Error('Cover unavailable');
      texture = new Image();
      texture.src = match[1];
      await texture.decode();
      const image = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, image);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, texture);
      gl.uniform1i(gl.getUniformLocation(program, 'u_texture'), 0);
      ready = true;
      resize();
      observer = new ResizeObserver(resize);
      observer.observe(hero);
      schedule();
      canvas.addEventListener('webglcontextlost', (event) => {
        event.preventDefault();
        lost = true;
        reset();
      });
    } catch {
      lost = true;
      reset();
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
    }
  }
  hero.addEventListener('pointermove', (event) => {
    if (!allowed() || event.pointerType === 'touch') return;
    const bounds = hero.getBoundingClientRect();
    const height = canvas ? parseFloat(canvas.style.height) : Math.min(bounds.height, bounds.width * 826 / 1903);
    targetX = event.clientX - bounds.left;
    targetY = event.clientY - bounds.bottom + height;
    if (!ready) { x = targetX; y = targetY; }
    over = true;
    initialize();
    schedule();
  }, { passive:true });
  hero.addEventListener('pointerleave', () => { over = false; schedule(); }, { passive:true });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) reset();
    else if (over) schedule();
  }).observe(hero);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) reset();
    else if (over) schedule();
  });
  const preferenceChanged = () => {
    if (!allowed()) { reset(); }
  };
  desktop.addEventListener('change', preferenceChanged);
  reducedMotion.addEventListener('change', preferenceChanged);
}
