from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 pg=b.new_page(viewport={'width':1280,'height':768})
 pg.set_default_timeout(4000)
 errs=[]
 pg.on("pageerror",lambda e:errs.append(str(e)))
 pg.on("console",lambda msg:errs.append(msg.text) if msg.type=='error' else None)
 pg.goto(Path('生物学3D实验室.html').resolve().as_uri())
 pg.wait_for_timeout(300)
 pg.evaluate('Lesson3D.pause()')
 pg.evaluate('Lesson3D.seek(16)')
 pg.evaluate('Lesson3D.resume()')
 def click(x):pg.locator(x).first.click()
 def read(x):return pg.locator(x).first.text_content()
 pg.wait_for_timeout(1700)
 pg.screenshot(path="效果预览.png")
 for s,v in [(13,'0'),(16,'+8'),(26,'+16'),(33,'0'),(36,'−38'),(48,'−70')]:
  pg.evaluate(f'Lesson3D.seek({s})')
  assert read('#reading strong')==v,(s,read('#reading strong'))
  if v=='0':assert read('#polarity')=='内外等电位'
 pg.evaluate('Lesson3D.resume()')
 click('#test')
 for q,ans in enumerate([(-1,1),(1,1),(1,-1),(-1,-1)]):
  pg.locator("#qpoints button").nth(q).click()
  for i,d in enumerate(ans):click(f'#answers [data-index="{i}"][data-v="{d}"]')
  click('#check')
  assert '都对了' in read('#reply'),read('#reply')
  if q==1:pg.screenshot(path='quiz.png')
 print("4 pts/2 zero/4 quizzes passed")
 click('#answers [data-index="1"][data-v="1"]');click('#check')
 assert '再看' in read('#reply')
 click('#original')
 for i in (1,2,3):pg.locator('#opts input').nth(i).check()
 click('#mark')
 assert '正确' in read('#paperfeedback')
 pg.screenshot(path='paper.png')
 click('#enter')
 pg.wait_for_timeout(300)
 click('#play')
 assert pg.evaluate('document.getElementById("play").ariaLabel')=='播放'
 click('#home')
 click('#steps button:nth-child(5)')
 pg.wait_for_timeout(300)
 assert read('#reading strong')=='−38'
 pg.mouse.move(400,280);pg.mouse.down();pg.mouse.move(518,289,steps=8);pg.mouse.up()
 click('#home')
 for x in ['labels','particles','forces']:
  click('[data-layer="'+x+'"]')
  click('[data-layer="'+x+'"]')
 pg.set_viewport_size({'width':390,'height':844})
 click('#test')
 pg.wait_for_timeout(300)
 assert pg.evaluate('document.documentElement.scrollWidth')<=390
 assert len(errs)==0,errs
 print("Error feedback, BCD, replay, play, orbit, reset, layers, mobile width passed")
 b.close()