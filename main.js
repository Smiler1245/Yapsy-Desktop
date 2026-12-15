const {app,BrowserWindow,shell,session,desktopCapturer}=require('electron');
const {url}=require('./config.json');
const origin=new URL(url).origin;
const signIn=u=>/^https:\/\/([\w-]+\.firebaseapp\.com|accounts\.google\.com)\//.test(u);
function open(){
  const w=new BrowserWindow({width:1200,height:800,minWidth:400,minHeight:500,backgroundColor:'#0f0d17',icon:__dirname+'/icon.png',autoHideMenuBar:true});
  w.webContents.setWindowOpenHandler(({url:u})=>{
    if(signIn(u)||u.startsWith(origin))return{action:'allow'};
    if(/^https?:/.test(u))shell.openExternal(u);
    return{action:'deny'};
  });
  w.loadURL(url);
}
app.whenReady().then(()=>{
  const ok=['media','notifications','fullscreen','clipboard-sanitized-write'];
  session.defaultSession.setPermissionRequestHandler((wc,p,cb,d)=>cb(d.requestingUrl.startsWith(origin)&&ok.includes(p)));
  session.defaultSession.setDisplayMediaRequestHandler((r,cb)=>{
    desktopCapturer.getSources({types:['screen']}).then(s=>cb({video:s[0]}));
  },{useSystemPicker:true});
  open();
});
app.on('window-all-closed',()=>app.quit());
