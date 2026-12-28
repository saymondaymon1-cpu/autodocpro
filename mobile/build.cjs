const fs=require('node:fs'),sharp=require('sharp'),{execFileSync}=require('node:child_process')
const platform=process.argv[2]
if(!['android','ios','web'].includes(platform))throw Error('Expected android, ios or web')
const read=p=>fs.readFileSync(p,'utf8'),write=fs.writeFileSync
function replace(str,a,b){if(!str.includes(a))throw Error('Missing '+a);return str.replace(a,()=>b)}
function cut(s,a,b,c){const i=s.indexOf(a),j=s.indexOf(b,i+1);if(i<0||j<0)throw Error(a);return s.slice(0,i)+c+s.slice(j)}
fs.mkdirSync('www',{recursive:true})
for(let f of ['hero.png','logo.svg','180.png'])fs.copyFileSync('../app/'+f,'www/'+f)
write('www/guide.js',read('../app/guide.js').split('async function requestConsultation')[0])
let s=read('../app/index.html')
s=cut(s,'<link rel=manifest','<link rel=apple','')
s=cut(s,'function ics(i)','const chips','')
s=cut(s,"let draftCar=","window.onhashchange()\n</script>",`function chat(){
 main.innerHTML='<h1>Автоконсультант</h1><section class=panel><h3>Вопрос об автомобиле</h3><p>Чат откроется в браузере. Данные из гаража и фото останутся на телефоне. При отправке вопроса введённый текст и контекст беседы получат AutoDocPro и Cloud.ru. Не указывай телефон, госномер и VIN.</p><small>Ответ ИИ может содержать ошибки. Для точного диагноза нужен осмотр.</small><button class=primary onclick="openChat()">Открыть онлайн-чат</button></section><button class=ghost data-go=scan>Проверить по справочнику</button>'
 if(draft){
  const p=document.createElement('div');p.className='panel';p.textContent='Текст для копирования'
  const area=document.createElement('textarea');area.readOnly=true;area.value=draft;area.onclick=()=>area.select();p.append(area);main.prepend(p)
 }
}
document.querySelector('#install').textContent='О данных'
document.querySelector('#install').onclick=()=>onPrivacy()
`)
for(const [a,b] of [
 ["if(page==='chat'&&$('#q')&&!busy)draft=$('#q').value;","if(page==='chat')draft='';"],
 ['onclick="ics(${i})">В календарь','onclick="remind(${i})">${x.active?"Установлено · 09:00":"Напомнить"}'],
 ['Для уведомления сохрани событие в календаре телефона. Изменения в приложении не синхронизируются с календарём.','Нажми «Напомнить», чтобы включить местное уведомление на 09:00 в день ТО. Время доставки зависит от настроек телефона.'],
 ['function finish(i)','async function finish(i)'],
 ['state.tasks=state.tasks.filter(t=>t.id!==x.id);','try{await cancelAlerts([x])}catch{return toast("Не удалось отменить уведомление")};state.tasks=state.tasks.filter(t=>t.id!==x.id);'],
 ['function removeCar()','async function removeCar()'],
 ["for(let k of ['history','tasks'])",'try{await cancelAlerts(tasks())}catch{return toast("Не удалось отменить напоминания")};draft="";for(let k of ["history","tasks"])'],
 ['Данные хранятся в этом браузере.','Данные хранятся на устройстве.'],
 ['Сфотографируй панель на стоянке или выбери снимок','Выбери снимок панели из галереи'],
 ['Задать вопрос ИИ','Онлайн-чат с ИИ'],
 ['Выбери машину для консультаций и календаря ТО.','Выбери машину для поиска запчастей и планирования ТО.'],
 ['<script src=guide.js>','<script src="native.js"></script><script src=guide.js>'],
 ['</style>','body{user-select:none}textarea,input,.text{user-select:text}header{padding-top:calc(max(16px,env(safe-area-inset-top)) + 10px)}nav{padding-bottom:calc(max(14px,env(safe-area-inset-bottom)) + 6px)}</style>']
])s=replace(s,a,b)
new Function(s.split('<script>')[1].split('</script>')[0])
write('www/index.html',s)
require('esbuild').buildSync({entryPoints:['native.js'],bundle:true,outfile:'www/native.js',platform:'browser',target:'es2020'})
const logo=read('../app/logo.svg')
const icon=(size,file,pad=0)=>sharp(Buffer.from(logo)).resize(size-2*pad).extend({top:pad,bottom:pad,left:pad,right:pad,background:'#101215'}).removeAlpha().png().toFile(file)
async function run(){
 if(platform==='web')return
 const cap=(...args)=>execFileSync('node_modules/.bin/cap',args,{stdio:'inherit'})
 if(!fs.existsSync(platform))cap('add',platform)
 cap('sync',platform)
 const modify=(path,a,b)=>{let t=read(path);if(t.includes(a))write(path,t.replaceAll(a,b))}
 if(platform==='android'){
  const res='android/app/src/main/res/'
  modify('android/app/src/main/AndroidManifest.xml','android:allowBackup="true"','android:allowBackup="false"')
  modify(res+'values/ic_launcher_background.xml','#FFFFFF','#101215')
  for(const [d,n] of Object.entries({mdpi:48,hdpi:72,xhdpi:96,xxhdpi:144,xxxhdpi:192})){
   let dir=res+'mipmap-'+d+'/'
   for(const f of ['ic_launcher','ic_launcher_round'])await icon(n,dir+f+'.png')
   await icon(n*2.25,dir+'ic_launcher_foreground.png',Math.round(n*.41))
  }
  for(let d of fs.readdirSync(res).filter(d=>d.startsWith('drawable'))){
   let file=res+d+'/splash.png'
   if(fs.existsSync(file))await icon(720,file,242)
  }
  if(!read('android/variables.gradle').includes('targetSdkVersion = 36'))throw Error('Check target SDK')
 }else{
  const base='ios/App/App/',assets=base+'Assets.xcassets/'
  modify('ios/App/App.xcodeproj/project.pbxproj','TARGETED_DEVICE_FAMILY = "1,2";','TARGETED_DEVICE_FAMILY = 1;')
  modify(base+'Info.plist','<string>en</string>','<string>ru</string>')
  if(!read(base+'Info.plist').includes('NSCameraUsageDescription'))modify(base+'Info.plist','<key>CFBundleDevelopmentRegion</key>','<key>NSCameraUsageDescription</key><string>Снять панель приборов для просмотра на устройстве по вашему запросу.</string><key>NSPhotoLibraryUsageDescription</key><string>Показать выбранное фото панели приборов на этом устройстве.</string><key>CFBundleDevelopmentRegion</key>')
  await icon(1024,assets+'AppIcon.appiconset/AppIcon-512@2x.png')
  for(let f of fs.readdirSync(assets+'Splash.imageset').filter(f=>f.endsWith('.png')))await icon(2732,assets+'Splash.imageset/'+f,1210)
 }
}
run().catch(e=>{console.error(e);process.exitCode=1})

