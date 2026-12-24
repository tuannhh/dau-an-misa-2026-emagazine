// Vụ nổ sáng ở cổng 2027 (đoạn kết): ánh sáng gom về cổng, bung thành tia và vòng sóng, rồi còn lại luồng sáng chạy về phía người xem.
import * as THREE from 'three'
export function taoNo() {
  const u = { uTime: { value: 0 }, uTu: { value: 99 }, uMo: { value: 0 } }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: u,
    vertexShader: 'varying vec2 vP; void main(){ vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: /* glsl */`uniform float uTime,uTu,uMo; varying vec2 vP;
      float h(float n){ return fract(sin(n*127.1)*43758.5453); }
      void main(){ float r=length(vP), g=atan(vP.y,vP.x)/6.28318+.5; vec3 c=vec3(0.);
        // luồng sáng chạy từ cổng ra, chạy mãi nhưng nhạt
        for(int i=0;i<3;i++){ float n=46.+float(i)*23.; float o=floor(g*n), k=h(o+float(i)*17.); float lech=(fract(g*n)-.5+(h(o+3.)-.5)*.6)/n*6.28318*r; float day=.007+.0026*r;
          float v=fract(k*7.3-uTime*(.1+k*.2)+pow(r/13.,.6)); float duoi=smoothstep(0.,.02,v)*pow(max(0.,1.-v),11.);
          c+=mix(vec3(.12,.45,1.),vec3(.55,.88,1.),k)*step(.5,k)*exp(-lech*lech/(day*day))*duoi*smoothstep(1.4,3.6,r)*smoothstep(12.8,6.,r)*(.55+2.4*exp(-uTu*1.1)*step(.35,uTu)); }
        float t=uTu-.38;   // 0,38 giây đầu gom sáng
        float gom=smoothstep(0.,.38,uTu)*step(uTu,.38); c+=vec3(.55,.85,1.)*gom*exp(-r*r*(1.6+4.*gom))*1.6;
        if(t>0.){ float s=t*8.5*exp(-t*.22); float day=.05+t*.13; float vong=exp(-pow((r-s)/day,2.))*exp(-t*1.5); float vong2=exp(-pow((r-s*.62)/(day*.6),2.))*exp(-t*1.9);
          c+=vec3(.3,.72,1.)*vong*1.7+vec3(.45,.35,1.)*vong2*1.1; float tl=(fract(g*140.)-.5)/140.*6.28318*r; float tia=pow(h(floor(g*140.)),5.)*exp(-tl*tl/(.0002+.00005*r*r));
          c+=vec3(.45,.8,1.)*tia*exp(-t*2.1)*smoothstep(s+1.4,s*.4,r)*1.5; c+=vec3(1.)*exp(-r*r*.5)*exp(-t*3.4)*2.2; }
        gl_FragColor=vec4(c*uMo,1.); }` }))
  m.position.set(0, .35, -3.7); m.renderOrder = 8; m.frustumCulled = false
  const group = new THREE.Group(); group.add(m); group.visible = false
  /** tu: số giây từ lúc nổ. Trả về độ đẩy các hạt ra xa cổng (âm là hút vào). */
  return { group, capNhat(giay, tu, mo) { u.uTime.value = giay; u.uTu.value = tu; u.uMo.value = mo; group.visible = mo > .02
    if (tu < .38) return -.16 * Math.sin(tu / .38 * Math.PI / 2); const t = tu - .38; return t > 4 ? 0 : 1.15 * (1 - Math.exp(-t * 14)) * Math.exp(-t * 1.7) - .16 * Math.exp(-t * 20) } }
}
