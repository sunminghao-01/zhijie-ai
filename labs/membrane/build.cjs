const fs=require("fs"),esbuild=require('esbuild')
let read=f=>fs.readFileSync(f,"utf8")
let js=esbuild.buildSync({entryPoints:['main.js'],tsconfigRaw:{},bundle:true,write:false,format:'iife',target:'es2020',minify:true,legalComments:'inline'}).outputFiles[0].text
fs.writeFileSync('生物学3D实验室.html',read("index.html").replace("/* STYLE */",()=>read("style.css")).replace("/* SCRIPT */",()=>js.replaceAll('</script','<\\/script')))
