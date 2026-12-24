from playwright.sync_api import sync_playwright
from pathlib import Path
import imageio_ffmpeg,subprocess,time
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 pg=b.new_page(viewport={'width':1280,'height':768})
 pg.on("pageerror",lambda e:print("error",e))
 pg.goto(Path('生物学3D实验室.html').resolve().as_uri())
 pg.wait_for_timeout(400)
 pg.add_style_tag(content="*{animation:none!important;transition:none!important}")
 pg.evaluate("Lesson3D.seek(0,0)")
 start=time.monotonic()
 proc=subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate','24','-i','-','-an','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart','演示预览.mp4'],stdin=subprocess.PIPE)
 for i in range(337):
  sec=i/24
  t=min(52,sec*1.1 if sec<2 else 2.2+(sec-2)*4.15)
  pg.evaluate('([t,e])=>Lesson3D.seek(t,e)',[t,min(1,sec/2)])
  proc.stdin.write(pg.screenshot(type='jpeg',quality=93))
  if i in (0,30,90,130,180,215,260,324):pg.screenshot(path='f'+str(i)+'.png'); print(i,time.monotonic()-start,flush=True)
 proc.stdin.close()
 print(proc.wait())
 b.close()