import {Browser} from '@capacitor/browser'
import {LocalNotifications as alerts} from '@capacitor/local-notifications'
const appURL='https://saymondaymon1-cpu.github.io/autodocpro/app/#chat'
async function openPage(url){
 if(!/^https:\/\/(www\.ozon\.ru|market\.yandex\.ru|max\.ru|saymondaymon1-cpu\.github\.io)\//.test(url))return
 try{await Browser.open({url})}catch{toast('Не удалось открыть страницу. Проверь соединение.')}
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="https://"]')
 if(link){e.preventDefault();openPage(link.href)}
})
window.openChat=()=>openPage(appURL)
window.remind=async i=>{
 const x=tasks()[i],at=new Date(x.date+'T09:00:00')
 if(at<=new Date())return toast('Выбери дату, для которой 09:00 ещё не наступило.')
 try{
  if((await alerts.requestPermissions()).display!=='granted')return toast('Разреши уведомления в настройках телефона.')
  if(!x.nid){state.seq=(state.seq||0)+1;x.nid=state.seq;save()}
  const id=x.nid
  await alerts.schedule({notifications:[{id,title:'AutoDocPro · ТО',body:'На сегодня запланировано обслуживание. Открой раздел ТО.',schedule:{at}}]})
  if(!(await alerts.getPending()).notifications.some(n=>n.id===id))throw Error()
  x.active=true;save();render();toast('Напоминание на '+dateRu(x.date)+' в 09:00')
 }catch{toast('Не удалось подтвердить напоминание. Проверь разрешения.')}
}
window.cancelAlerts=async list=>{
 const notifications=list.filter(x=>x.nid).map(x=>({id:x.nid}))
 if(notifications.length)await alerts.cancel({notifications})
}
window.resetApp=async()=>{
 if(!confirm('Удалить все автомобили и записи ТО с этого устройства?'))return
 try{await cancelAlerts(state.tasks);localStorage.removeItem(key);location.reload()}catch{toast('Не удалось очистить данные')}
}
window.onPrivacy=()=>dialog('Данные и поддержка','<p>Авто, пробег, план ТО и напоминания хранятся на устройстве. Уведомления включаются по желанию. Для просмотра снимка выбери фото. Приложение не отправляет снимок на сервер.</p><p>При открытии чата в браузере сведения из гаража не передаются. Введённые там вопросы обрабатывают AutoDocPro и Cloud.ru. Не вводи персональные данные. Поиск в магазинах передаёт запрос продавцу при переходе по ссылке.</p><p>Поддержка и обращения по данным — truparts@mail.ru</p><button class=ghost onclick="modal.close();resetApp()">Удалить данные приложения</button>')

