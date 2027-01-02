# Builds the v2 coach + golfer prototype into dist/ (the site root): index.html = app mode, both.html = side by side.
# Its images go in dist/img/ (not assets/) so they never clash with files cached by the older previews.
import os,shutil
here=os.path.dirname(os.path.abspath(__file__));src=os.path.join(here,'src');out=os.path.join(here,'..','dist')
r=lambda f:open(os.path.join(src,f),encoding='utf-8').read()
css=r('style.css');core=['core.js','shared.js','coach.js','golfer.js','ranges.js','onboard.js','bench.js','evidence.js','rounds.js','insights.js','review.js','fit.js','practice.js','drills.js','pictures.js','drillmake.js','perf.js','tiger.js','debt.js','area.js','scoring2.js','putt.js','shotedit.js','round1.js','courses.js','entry5.js','process.js']
fix=lambda h:h.replace('assets/','img/')
js=lambda fs:'{\n'+'\n'.join(r(f) for f in fs)+'\n}'
os.makedirs(os.path.join(out,'img'),exist_ok=True)
for f in os.listdir(os.path.join(here,'assets')):shutil.copy(os.path.join(here,'assets',f),os.path.join(out,'img',f))
for f in ['icon-180.png','icon-512.png']:shutil.copy(os.path.join(here,'..','host',f),os.path.join(out,'img',f))
open(os.path.join(out,'both.html'),'w',encoding='utf-8').write(fix(r('shell.html').replace('/*CSS*/',css).replace('/*JS*/',js(core+['boot.js']))))
open(os.path.join(out,'index.html'),'w',encoding='utf-8').write(fix(r('appshell.html').replace('/*CSS*/',css+r('app.css')).replace('/*JS*/',js(core+['appboot.js']))))
open(os.path.join(out,'manifest.json'),'w').write('{"name":"Fore! v2","short_name":"Fore! v2","start_url":"./","scope":"./","display":"standalone","orientation":"portrait","background_color":"#f4f4f2","theme_color":"#f4f4f2","icons":[{"src":"img/icon-180.png","sizes":"180x180","type":"image/png"},{"src":"img/icon-512.png","sizes":"512x512","type":"image/png","purpose":"any"}]}')
print('built dist (v2 at the root)')
