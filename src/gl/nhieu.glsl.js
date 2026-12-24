// Nhiễu dùng chung cho các shader.
export const NHIEU = /* glsl */`
float bam(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float nhieu(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(bam(i),bam(i+vec3(1,0,0)),f.x),mix(bam(i+vec3(0,1,0)),bam(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(bam(i+vec3(0,0,1)),bam(i+vec3(1,0,1)),f.x),mix(bam(i+vec3(0,1,1)),bam(i+vec3(1,1,1)),f.x),f.y),f.z); }
vec3 nhieu3(vec3 p){ return vec3(nhieu(p),nhieu(p+31.7),nhieu(p+67.3))*2.-1.; }
`
