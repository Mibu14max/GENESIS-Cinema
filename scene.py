import bpy as b,json,random,os
from math import *
from pathlib import Path
out=Path(os.environ.get('TAKE','outputs')).resolve()
d=json.loads((out/'shot.json').read_text())
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene;r=s.render
r.engine='CYCLES';s.cycles.samples=2;s.cycles.use_denoising=False;s.cycles.device='CPU';s.cycles.max_bounces=0
r.resolution_x=960;r.resolution_y=408;r.resolution_percentage=100;r.fps=24;s.frame_end=120
s.view_settings.view_transform='Standard'
random.seed(45);U=random.uniform
def color(h):return tuple((x/255)**2.2 for x in bytes.fromhex(h))+(1,)
def mat(h):
 m=b.data.materials.get(h)
 if m:return m
 m=b.data.materials.new(h);m.use_nodes=True;n=m.node_tree
 e=n.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=color(h)
 n.links.new(e.outputs[0],n.nodes.get('Material Output').inputs[0]);return m
def mesh(v,f,h):
 a=b.data.meshes.new('Form');a.from_pydata(v,[],f);a.update();o=b.data.objects.new('Form',a);s.collection.objects.link(o);a.materials.append(mat(h));return o
def poly(v,z,h):return mesh([(x,y,z) for x,y in v],[list(range(len(v)))],h)
def disk(x,y,z,R,h,N=48):return poly([(x+R*cos(i*tau/N),y+R*sin(i*tau/N)) for i in range(N)],z,h)
def key(o,i):o.keyframe_insert('location',frame=i)
b.ops.object.camera_add(location=(0,0,10));c=s.camera=s.objects['Camera'];c.data.lens=36
g=-1 if d['glide']=='left' else 1
for i,t in [(1,-1),(120,1)]:c.location=(.38*g*t,.045*t,10-.28*t);key(c,i)
sky={'crimson':'862945','blue':'273d64'}.get(d['sky'],'963d39')
o=poly([(-25,-14),(25,-14),(25,14),(-25,14)],-30,sky);m=o.data.materials[0];n=m.node_tree
tex=n.nodes.new('ShaderNodeTexCoord');sep=n.nodes.new('ShaderNodeSeparateXYZ');ramp=n.nodes.new('ShaderNodeValToRGB')
n.links.new(tex.outputs['Generated'],sep.inputs[0]);n.links.new(sep.outputs['Y'],ramp.inputs[0]);n.links.new(ramp.outputs[0],n.nodes.get('Emission').inputs[0])
a=ramp.color_ramp.elements;a[0].color=color('fff1ae');a[0].position=.43;a[1].color=color(sky);a[1].position=.84;a.new(.59).color=color({'blue':'9982b5','crimson':'f25549'}.get(d['sky'],'ff9951'))
disk(7.4,2.3,-27,1.96,'fffad6',128)
for j in range(38):
 x=U(-17,17);y=U(-1,6);w=U(.4,4)
 poly([(x-w,y),(x,y+U(.02,.12)),(x+w,y),(x+.5,y-.02)],-21+j*.01,'ffaf62' if y<3 else 'ea794a')
for j,h in enumerate(['eb9455','cc6842','a04836','672f2a','391f25','170f19']):
 k=2.5-j*.34;z=10-10*k
 pts=[(-7*k,-4*k)]
 for i in range(201):
  x=i*.07-7;y=-.13-j*.25+.12*sin(x*2+j)+.05*sin(5*x)+U(-.032,.032)
  pts.append((x*k,y*k))
 poly(pts+[(7*k,-4*k)],z,h)
 if j in [2,3,4]:
  for i in range(125):
   x=U(-6,6)*k;y=U(-1.38,-.88)*k;w=.016*k;u=x+U(-.23,.23);v=y+U(.22,.85)*k
   poly([(x-w,y-.65),(u-w*.3,v),(u-w*1.8,v),(u,v+.11),(u+w*1.8,v),(u+w*.3,v),(x+w,y-.65)],z+.03,h)
   disk(x,y,z+.04,U(.038,.082)*k,h,10)
   poly([(x-.18*k,y-.6),(x-.09*k,y-.05),(x+.09*k,y-.05),(x+.18*k,y-.6)],z+.03,h)
wind=1 if d['wind']=='strong' else .48
for j,(x,y,k) in enumerate([(-.8,.74,1.7),(3.4,.89,1.52),(.5,.18,1.6),(4.1,1.7,1.04),(-1.54,1.45,1.13),(2.75,.07,1.35)]):
 x*=k;y*=k;z=10-10*k;w=.018
 poly([(x-w,-4),(x-w,y),(x,y+.22),(x+w,y),(x+w,-4)],z,'391823')
 disk(x,y,z+.01,.05,'ffe28b')
 def flag(t):
  for i in range(33):
   p=i/32;u=p*1.62;phase=8*p-t+j
   for side in [0,1]:
    yield (x+u,y-.07-.54*side*(1-p)-.2*p+.16*p*sin(phase),z+.03+.15*p*cos(phase))
 f=mesh(list(flag(0)),[(i,i+1,i+3,i+2) for i in range(0,64,2)],{'blue':'234868','red':'941623'}.get(d['flag'],'cc410d'))
 f.shape_key_add(name='Basis')
 for i in range(8):
  q=f.shape_key_add(name=str(i))
  for v,p in zip(q.data,flag(i*pi/4)):v.co=p
  for l in range(-1,32):
   q.value=float(l%8==i);q.keyframe_insert('value',frame=1+(4 if wind==1 else 8)*l)
# Bronze wheel, turned rings and radial spokes
b.ops.object.empty_add(location=(-1.98,-.64,3));hub=b.context.object;hub.rotation_euler=(.08,.54,-.13)
def mount(o):o.parent=hub
def ring(R,w,z,h):
 b.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=w,major_segments=120,minor_segments=10,location=(0,0,z))
 o=b.context.object;mount(o);o.data.materials.append(mat(h));o.data.materials.append(mat('f6a447'));o.data.materials.append(mat('542222'))
 for p in o.data.polygons:
  t=p.normal.x*.65+p.normal.y*.7+p.normal.z*.27;p.material_index=1 if t>.83 else 2 if t>.25 else 0
for R,w,z in [(1.69,.154,0),(1.56,.035,.11),(1.79,.04,.12),(.35,.105,.05),(.24,.06,.17),(.14,.045,.21)]:ring(R,w,z,'20111a')
for i in range(72):
 a=tau*i/72
 mount(disk(1.68*cos(a),1.68*sin(a),.16,.027,'c56d31',10))
 if i%4:continue
 for w,z,h in [(.083,0,'24131b'),(.012,.01,'9d4922')]:
  mount(poly([(u*cos(a)-v*sin(a),u*sin(a)+v*cos(a)) for u,v in [(.22,-w),(.58,-w),(1.4,-w*.48),(1.65,-w),(1.65,w),(1.4,w*.48),(.58,w),(.22,w)]],z,h))
mount(disk(0,0,.2,.22,'26141a'))
for i in range(230):
 x=U(-5,5);y=U(-1.8,.35);z=U(.8,4)
 o=disk(x,y,z,U(.002,.012),random.choice(['f89a43','ffd87d','c46b39']),6);key(o,1);o.location=(U(.3,1.9)*wind,U(.05,.85),0);key(o,120)
for i in range(7):
 x=U(1,5);y=U(1.3,2.3)
 o=poly([(-.22,.09),(-.09,.071),(0,.01),(.12,.08),(.2,.06),(.1,.05),(0,-.03),(-.1,.045)],0,'50222a')
 o.location=(x,y,-10);key(o,1);o.location=(x+3,y+.55,-10);key(o,120)
 for l in range(27):o.scale.y=cos(l*pi+i);o.keyframe_insert('scale',index=1,frame=l*5+1)
if os.environ.get('CINEMA_PREVIEW') == '1':
 s.frame_set(60)
 r.image_settings.file_format='PNG'
 r.filepath=str(out/'preview.png')
 b.ops.render.render(write_still=True)
else:
 r.image_settings.file_format='FFMPEG';r.ffmpeg.format='MPEG4';r.ffmpeg.codec='H264';r.ffmpeg.constant_rate_factor='HIGH';r.filepath=str(out/'Kurukshetra.mp4')
 b.ops.wm.save_as_mainfile(filepath=str(out/'Kurukshetra.blend'))
 b.ops.render.render(animation=True)
