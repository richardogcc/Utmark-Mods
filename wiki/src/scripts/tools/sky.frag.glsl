#version 300 es
precision highp float;
out vec4 outColor;
uniform vec2 res;
uniform vec4 times; // daylight, twilight, lunar phase, star density
uniform vec4 sun, moon; // projected centre, radius, brightness
uniform vec3 sunlight, moonlight, opacity;
uniform vec4 lights; // intensity, hue, width, stellar intensity
uniform vec4 planet; // projected centre, radius, brightness
uniform vec4 rings; // opening, extent, tilt, opacity
uniform vec3 stone;

float hash(vec2 p) {
    vec3 n=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    n+=dot(n,n.yzx+33.33);
    return fract((n.x+n.y)*n.z);
}
float noise(vec2 p) {
    vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float hills(vec2 p) {
    float a=0.,w=.52;
    for(int i=0;i<5;i++){a+=noise(p)*w;p=mat2(1.7,-1.2,1.2,1.7)*p+13.;w*=.49;}
    return a;
}
vec3 orb(vec3 sky,vec2 p,vec4 disc,vec3 filterRgb,bool solar) {
    float alpha=solar?opacity.x:opacity.y;
    if(alpha<=0.) return sky;
    vec2 q=(p-disc.xy)/max(disc.z,.0001);
    float r=length(q);
    vec3 tint=disc.w*filterRgb;
    sky+=alpha*tint*(solar?.58:.095)*exp(-r*.53);
    if(r>1.05) return sky;
    vec3 n=vec3(q,sqrt(max(0.,1.-r*r)));
    float a=6.283185*times.z;
    float lit=solar?1.:smoothstep(-.06,.08,dot(n,vec3(sin(a),0.,-cos(a))));
    float face=solar?1.35:.54+.56*hills(q*5.+n.z);
    vec3 light=tint*face*(.09+.91*lit)*(.78+.22*n.z);
    float aa=min(.42,1.25/(disc.z*res.y));
    return mix(sky,light+sky*(solar?.1:.035),alpha*(1.-smoothstep(1.-aa,1.+aa,r)));
}
vec3 world(vec3 sky, vec2 p) {
    if(planet.z<=0. || opacity.z<=0.) return sky;
    vec3 behind=sky;
    float c=cos(rings.z),s=sin(rings.z);
    vec2 q=mat2(c,-s,s,c)*(p-planet.xy)/planet.z;
    float d=length(q);
    // Intersect the inclined ring plane. Its near arc crosses the visible hemisphere.
    float ringR=length(vec2(q.x,q.y/max(abs(sin(rings.x)),.012)));
    float z=sqrt(max(0.,1.-d*d));
    if(d<1.){
        float band=.94+.055*sin(q.y*32.+.25*noise(q*22.));
        vec3 n=vec3(q,z);
        float b=.07+.85*max(0.,dot(n,normalize(vec3(-.68,.4,.47))));
        sky=stone*planet.w*(band*b+.3*pow(1.-z,3.));
    }
    if(ringR>1.13 && ringR<rings.y && (d>1. || q.y*sign(rings.x)<0.)){
        float stripe=.74+.2*sin(72.*ringR)+.06*sin(145.*ringR);
        sky=mix(sky,stone*planet.w*stripe,rings.w*.77);
    }
    return mix(behind,sky,opacity.z);
}
vec3 dome(vec2 p) {
    float day=times.x, dusk=times.y;
    float h=max(0.,p.y);
    vec3 deep=mix(vec3(.016,.039,.096),vec3(.13,.41,.69),day);
    vec3 rim=mix(vec3(.17,.29,.39),vec3(.88,.9,.87),day);
    rim=mix(rim,vec3(1.,.51,.24),dusk);
    vec3 col=mix(deep,rim,exp(-h*4.3));
    if(day<.96){
        vec2 st=p*210.;
        float star=hash(floor(st));
        float w=1.-smoothstep(0.,.43,length(fract(st)-.5));
        col+=vec3(.8,.92,1.)*step(1.-times.w*.027,star)*w*(1.-day)*lights.w;
        float curtain=.34+.17*sin(p.x*3.+.4)+.065*sin(p.x*9.2)+.04*noise(vec2(p.x*21.,3.));
        float y=(p.y-curtain)/lights.z;
        float rays=.4+.6*noise(vec2(p.x*92.+h*7.,4.));
        vec3 hue=.52+.48*cos(6.283185*(lights.y+vec3(0.,-.333,.333)));
        col+=mix(hue,vec3(.55,.21,.76),smoothstep(.0,.24,y))*rays*lights.x*
             (1.-day)*smoothstep(-.06,.008,y)*exp(-max(0.,y)*13.)*.93;
    }
    col=world(col,p);
    col=orb(col,p,moon,moonlight,false);
    col=orb(col,p,sun,sunlight,true);
    float veil=smoothstep(.48,.81,hills(p*vec2(3.1,13.)+5.1));
    return mix(col,mix(rim,deep,.28),veil*.42);
}
vec3 shore(vec2 p) {
    vec3 col=dome(p);
    for(int i=0;i<3;i++){
        float k=float(i);
        float m=hills(vec2(p.x*3.1+9.*k,8.3+k));
        float crest=.025+(.36-.13*k)*m-.024*k;
        vec3 face=mix(vec3(.021,.055,.084),vec3(.16,.26,.31),times.x);
        face+=vec3(.095,.12,.16)*(2.-k);
        if(i==0 && p.y>crest-.055*m-.025*noise(p*90.))face+=.36*(times.x+.2);
        col=mix(col,face,1.-smoothstep(crest-.002,crest+.002,p.y));
    }
    return col;
}
void main() {
    vec2 uv=gl_FragCoord.xy/res;
    vec2 p=(uv-vec2(.5,.3))*vec2(res.x/res.y,1.);
    vec3 color;
    if(p.y<0.) {
        float ripple=noise(vec2(p.x*23.,p.y*324.))-.5;
        vec2 reflected=vec2(p.x+ripple*.028,-p.y+ripple*(.025-.14*p.y));
        color=shore(reflected)*vec3(.58,.68,.76)+vec3(.04,.087,.11)*(1.+ripple);
    } else color=shore(p);
    color*=1.-.24*dot(uv-.5,uv-.5);
    outColor=vec4(clamp(color,0.,1.),1.);
}
