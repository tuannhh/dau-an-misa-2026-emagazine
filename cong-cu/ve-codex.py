# Nhờ Codex vẽ cảnh chương + linh vật tách nền. Chạy: python ve-codex.py [mã...]
import subprocess,sys,os
from concurrent.futures import ThreadPoolExecutor
D='D:/MISA-project/dau-an-misa-2026-emagazine'; R='D:/MISA-project/dau-an-misa-2026/work/ref/'; O=D+'/media-goc/ve/tho/'
MC="""The attached images are references: official MISA AI-agent mascots (panda-like / round robots) and the official MISA yellow uniform polo (black collar and placket with a thin red stripe, black-red cuffs, small MISA logo on the wearer's left chest). Draw the mascot faithful in identity to its reference (face, visor, hair, proportions, white-black robotic parts, cyan lights) in a NEW natural dynamic pose. Where it wears the polo it must match the polo reference, MISA logo spelled correctly. """
CUT=MC+"""One single mascot, full body with every limb, wing and prop inside the frame, generous margin on all sides, premium cinematic 3D render, crisp edges, soft neutral daylight with subtle cyan rim light, no floor, no shadow, no glow spilling outside the silhouette. Background: perfectly flat pure magenta #FF00FF, no gradient, no magenta reflections on the mascot. No text except the shirt logo. Portrait 1024x1536. """
SC="""No text, no letters, no logos, no flags, no maps, no watermark. Ultra-detailed premium cinematic 3D render / concept art, highest resolution, landscape 1536x1024. """
J={
'mc-banhang':(['banhang','ao'],CUT+"White-haired female Sales mascot in the yellow polo, handing over a small paper shopping bag with one hand, the other hand giving a friendly wave, mid-step."),
'mc-ava':(['ava'],CUT+"Winged robot AVA flying diagonally toward the viewer, one arm stretched forward pointing the way, wings open wide, keeps its own chest plate with the word AVA, no polo."),
'mc-it':(['it'],CUT+"Big round robot-panda IT sitting cross-legged and typing on a floating translucent blue holographic keyboard, focused and happy."),
'mc-ketoan':(['ketoan','ao'],CUT+"Red-haired female Accounting panda in the yellow polo, holding a long paper receipt in one hand and a thick ledger under the other arm, confident smile."),
'mc-ceo':(['ceo','ao'],CUT+"Black-haired CEO panda in the yellow polo, seen slightly from below, one arm raised pointing up and forward to the horizon, the other hand on hip."),
'mc-oneai':(['oneai'],CUT+"Round floating robot OneAI, both arms open wide in welcome, slightly tilted."),
# Tư thế chạm vào chữ ở bìa: mép tay thẳng đứng để áp vào cạnh số 26
'mc-ceo-day':(['ceo','ao'],CUT+"Black-haired CEO panda in the yellow polo, pushing hard with both hands against an INVISIBLE vertical wall located on the right side of the picture. Three-quarter side view facing right: both robotic palms flat, fingers up, pressed on the same vertical line at chest height and being the right-most part of the figure; body leaning strongly forward, front knee bent, back leg stretched far behind, determined playful smile. The wall itself must NOT be drawn."),
'mc-banhang-tua':(['banhang','ao'],CUT+"White-haired female Sales mascot in the yellow polo, pulling and leaning on the edge of an INVISIBLE vertical wall located on the left side of the picture: her hand on the left side of the picture is raised at shoulder height with the palm flat on that wall and is the left-most part of the figure, her body leans relaxed toward it, legs crossed at the ankles, the other hand waves cheerfully at the viewer. The wall itself must NOT be drawn. No bag."),
'mc-oneai-ngoi':(['oneai'],CUT+"Round robot OneAI sitting on an INVISIBLE ledge, front view, both small hands resting on the ledge beside its body, two short legs dangling down in front of the ledge, looking slightly up with a happy curious expression. The ledge itself must NOT be drawn. No clothes."),
'canh1-chip':([],SC+"The vast surface of a colossal futuristic AI processor seen from a low cinematic angle, like a monumental plaza at night: in the centre a large square glowing AI chip rises as a stepped pedestal with a soft vertical column of light above it; precise luminous circuit traces with 45-degree turns and round vias run across dark glass toward the viewer and to the horizon, carrying small pulses of light; a few low chip blocks and memory modules in the distance like a skyline. Clean, orderly, uncluttered, elegant, lots of dark negative space. Deep navy, electric blue, cyan, a touch of violet. No drums, no birds, no star patterns, no ornaments. Centre-weighted, lower-left third dark and calm."),
'canh2':(['it','sanxuat'],SC+MC+"Interior of a monumental AI factory: two endless rows of server racks with blue light recede to a vanishing point where a luminous neural sphere floats; streams of light run over the ceiling into the racks. On the right foreground, small, the two mascots from the references inspect a holographic panel. Deep navy, electric blue, violet. Left half calm."),
'canh3':(['ava','banhang','ao'],SC+MC+"Bright early morning on a Vietnamese traditional market street: narrow tube houses, striped awnings, fabric rolls, fruit baskets, fresh vegetables, motorbikes parked, warm sunrise from the end of the street with a clean pale-blue sky; delicate threads of blue light connect the stalls like a gentle network. Winged AVA flies above the street and the white-haired Sales mascot in the yellow polo greets from a stall. A few Vietnamese stallholders seen from behind or far away, unrecognisable, shop signs blank. Fresh, optimistic, light-blue and white palette with small yellow accents."),
'canh4':([],SC+"Night panorama: an elegant cable-stayed bridge made of light crosses a wide river between a modern Vietnamese capital skyline on the left and rice terraces, coastal towns and small lit houses on the right; hundreds of luminous arcs link rooftops across the river, reflections in the water. Deep navy, electric blue, violet, a few warm windows. Upper third calm sky."),
}
def run(k):
    r,t=J[k]; out=f'{O}{k}.png'
    p=f"""Use the built-in image generation tool (imagegen skill) to produce exactly ONE image. Do not draw with code, do not use the CLI fallback.
BRIEF: {t}
After generating, inspect it for mistakes (identity, logo spelling, anatomy, stray text, cropped limbs). If something is clearly wrong, regenerate once. Then copy the final PNG to {out}. Reply only with path and pixel size."""
    a=['codex.cmd','exec','--skip-git-repo-check','-s','workspace-write','-C',D]
    for x in r: a+=['-i',R+x+'.png']
    try:
        q=subprocess.run(a+['-'],input=p,capture_output=True,text=True,encoding='utf-8',errors='replace',timeout=800)
        open(f'{D}/logs/ve-{k}.txt','w',encoding='utf-8').write(q.stdout+'\n---\n'+q.stderr)
        print(k,os.path.exists(out),q.stdout.strip()[-120:].replace('\n',' '),flush=True)
    except Exception as e: print(k,'ERR',e,flush=True)
with ThreadPoolExecutor(5) as ex: list(ex.map(run,sys.argv[1:] or list(J)))
