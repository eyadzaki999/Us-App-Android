(()=>{
const C=window.US_CONFIG||{},$=id=>document.getElementById(id);
const SECTIONS=[
{k:'home',t:'مساحتنا',d:'مكان يجمع حكاياتنا وذكرياتنا.'},
{k:'timeline',t:'شريط الذكريات',kind:'memory'},
{k:'gallery',t:'ألبوم الصور',kind:'media'},
{k:'talk',t:'نتكلم',d:'اتكلم بصراحة وهدوء.',btn:'إرسال الرسالة'},
{k:'capsule',t:'رسائل للمستقبل',kind:'capsule'},
{k:'playlist',t:'قائمة أغانينا',kind:'playlist'},
{k:'surprise',t:'مفاجأة اليوم',kind:'surprise',btn:'اكشف مفاجأة النهارده'},
{k:'quiz',t:'اختبار الذكريات',kind:'quiz',btn:'اعرض الإجابة'},
{k:'calendar',t:'تقويمنا',kind:'event'},
{k:'notes',t:'ملاحظات مشتركة',kind:'note'},
{k:'private',t:'ركن خاص',d:'ملاحظاتك هنا خاصة بحسابك فقط.',btn:'حفظ'}];
function el(t,txt,cls){const n=document.createElement(t);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n}
const U={$,el,SECTIONS,sb:null,user:null,pair:null,content:[],secs:{},cache:{}};
U.secInfo=k=>{const i=SECTIONS.findIndex(s=>s.k===k),d=SECTIONS[i],s=U.secs[k]||{};return{k,i,kind:d.kind,title:s.title||d.t,desc:s.description??d.d??'',vis:s.visible!==false,btn:(s.settings||{}).button||d.btn||'',order:s.sort_order??i*10}};
U.safeUrl=u=>{try{const x=new URL(u);return /^https?:$/.test(x.protocol)?x.href:null}catch{return null}};
U.spotify=u=>{const m=/open\.spotify\.com\/(?:intl-[a-z]+\/)?(playlist|album|track)\/([A-Za-z0-9]+)/.exec(u||'');return m?{type:m[1],id:m[2]}:null};
U.spotifyFrame=u=>{const s=U.spotify(u);if(!s)return null;const f=document.createElement('iframe');f.className='sp';f.loading='lazy';f.title='Spotify';f.height=s.type==='track'?152:380;f.allow='autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';f.src=`https://open.spotify.com/embed/${s.type}/${s.id}?utm_source=generator&theme=0`;return f};
U.url=async it=>{const m=it.metadata||{};if(m.url)return U.safeUrl(m.url);const p=it.storage_path;if(!p)return null;if(U.cache[p])return U.cache[p];const{data,error}=await U.sb.storage.from('us-media').createSignedUrl(p,3600);if(error||!data)return null;return U.cache[p]=data.signedUrl};
U.mediaNode=it=>{const w=el('figure',null,'media'),t=(it.metadata||{}).mtype||'image';const err=m=>w.replaceChildren(el('p',m,'err'));
U.url(it).then(u=>{if(!u)return err('الملف غير متاح أو الرابط غير صالح');let n;if(t==='video'||t==='audio'){n=document.createElement(t);n.controls=true;n.preload='metadata';n.playsInline=true}else{n=document.createElement('img');n.loading='lazy';n.alt=it.title||''}n.onerror=()=>err('تعذّر تحميل الملف، تأكد أن الرابط يعمل وأن نوع الملف مدعوم');n.src=u;w.prepend(n)});
if(it.title)w.append(el('figcaption',it.title));return w};
U.upload=async f=>{if(!/^(image|video|audio)\//.test(f.type))throw Error('نوع الملف غير مدعوم (صور/فيديو/صوت فقط)');if(f.size>52428800)throw Error('الملف أكبر من 50 ميجابايت');const path=`${U.pair}/${crypto.randomUUID()}-${f.name.replace(/[^\w.\-]/g,'_')}`;const{error}=await U.sb.storage.from('us-media').upload(path,f,{contentType:f.type});if(error)throw error;return{path,mtype:f.type.split('/')[0]}};
U.load=async()=>{const[a,b]=await Promise.all([U.sb.from('content').select('*').eq('pair_id',U.pair).order('sort_order').order('created_at',{ascending:false}),U.sb.from('site_sections').select('*').eq('pair_id',U.pair)]);if(a.error||b.error)throw(a.error||b.error);U.content=a.data;U.secs=Object.fromEntries(b.data.map(s=>[s.key,s]))};
U.watch=fn=>{let t;const f=()=>{clearTimeout(t);t=setTimeout(fn,400)};U.sb.channel('us-'+U.pair).on('postgres_changes',{event:'*',schema:'public',table:'content',filter:'pair_id=eq.'+U.pair},f).on('postgres_changes',{event:'*',schema:'public',table:'site_sections',filter:'pair_id=eq.'+U.pair},f).on('postgres_changes',{event:'*',schema:'public',table:'talk_messages',filter:'pair_id=eq.'+U.pair},f).subscribe()};
function authUI(){let a=$('auth');if(!a){a=el('div');a.id='auth';document.body.append(a)}a.replaceChildren();const c=el('div',null,'card auth-card');a.append(c);return c}
U.start=async ready=>{try{await start0(ready)}catch(e){const c=authUI();c.append(el('h2','تعذّر التشغيل'),el('p',location.protocol==='file:'?'الموقع مفتوح كملف مباشر (file://) والمتصفح يمنع تسجيل الدخول بهذه الطريقة. انشر المجلد public على استضافة وافتح الرابط.':'خطأ: '+(e.message||e),'err'))}};
async function start0(ready){
 if(!C.url||!C.key||typeof supabase==='undefined'){authUI().append(el('h2','الإعداد ناقص'),el('p','حدّد SUPABASE_URL و SUPABASE_ANON_KEY ثم أعد البناء (راجع README).'));return}
 U.sb=supabase.createClient(C.url,C.key);
 U.sb.auth.onAuthStateChange((event,session)=>{if(event==='PASSWORD_RECOVERY'&&session)showRecoveryPassword(ready,session)});
 const{data:{session}}=await U.sb.auth.getSession();
 const hashParams=new URLSearchParams(location.hash.replace(/^#/,'').replace(/^\?/ ,''));
 const queryParams=new URLSearchParams(location.search);
 const recoveryLink=hashParams.get('type')==='recovery'||queryParams.get('type')==='recovery';
 if(recoveryLink&&session){showRecoveryPassword(ready,session);return}
 if(!session)return login(ready);
 U.user=session.user;
 const gate=await checkDevice(session.access_token);
 if(!gate.ok){await U.sb.auth.signOut();return login(ready,gate.message)}
 pairStep(ready)
}
const ACCOUNTS=[
 {name:'EYAD',email:'eyadaymanzaki@gmail.com'},
 {name:'MENNA',email:'drmennamostafa2@gmail.com'}
];
function deviceId(){
 let id=localStorage.getItem('us_device_id');
 if(!id){id=crypto.randomUUID();localStorage.setItem('us_device_id',id)}
 return id;
}
async function checkDevice(accessToken){
 try{
  const r=await fetch(C.url+'/functions/v1/device-guard',{method:'POST',headers:{'Content-Type':'application/json','apikey':C.key,'Authorization':'Bearer '+accessToken},body:JSON.stringify({device_id:deviceId()})});
  const j=await r.json();
  if(!r.ok||j.allowed!==true)return{ok:false,message:j.message||'تعذّر السماح بهذا الجهاز. الحد الأقصى جهازان لكل حساب.'};
  return{ok:true};
 }catch(e){return{ok:false,message:'تعذّر الاتصال بخدمة التحقق من الأجهزة. تأكد من الإنترنت وحاول مرة أخرى.'}}
}
function login(ready,initialMessage=''){
 const c=authUI(),pick=el('select'),pw=el('input'),code=el('input'),st=el('p',initialMessage,'hint');
 ACCOUNTS.forEach(a=>{const o=el('option',a.name);o.value=a.email;pick.append(o)});
 pw.type='password';pw.placeholder='كلمة المرور (اختياري)';pw.autocomplete='current-password';
 code.type='text';code.inputMode='numeric';code.autocomplete='one-time-code';code.maxLength=8;code.placeholder='اكتب كود الإيميل';
 const verify=el('button','تأكيد الكود وتسجيل الدخول','btn primary');
 verify.onclick=async()=>{
  const token=code.value.trim().replace(/\\s/g,'');
  if(!token){st.textContent='اكتب الكود اللي وصلك على الإيميل.';return}
  verify.disabled=true;st.textContent='جارٍ التحقق من الكود...';
  const{data,error}=await U.sb.auth.verifyOtp({email:pick.value,token,type:'email'});
  verify.disabled=false;
  if(error){st.textContent='الكود غير صحيح أو انتهت صلاحيته: '+error.message;return}
  const gate=await checkDevice(data.session.access_token);
  if(!gate.ok){await U.sb.auth.signOut();st.textContent=gate.message;return}
  U.user=data.user;pairStep(ready)
 };
 const send=el('button','إرسال كود تسجيل الدخول للإيميل','btn primary');
 send.onclick=async()=>{
  send.disabled=true;st.textContent='جارٍ إرسال كود الدخول...';
  const{error}=await U.sb.auth.signInWithOtp({email:pick.value,options:{shouldCreateUser:false}});
  send.disabled=false;
  if(error){st.textContent='تعذّر إرسال الكود: '+error.message;return}
  st.textContent='وصل كود تسجيل الدخول إلى الإيميل المختار. اكتبه هنا ثم اضغط تأكيد الكود.';
  code.focus();
 };
 const go=async()=>{
  st.textContent='جارٍ تسجيل الدخول...';
  const r=await U.sb.auth.signInWithPassword({email:pick.value,password:pw.value});
  if(r.error){st.textContent='فشل تسجيل الدخول: '+(r.error.message||'خطأ غير معروف')+(r.error.status?' ('+r.error.status+')':'');return}
  const gate=await checkDevice(r.data.session.access_token);
  if(!gate.ok){await U.sb.auth.signOut();st.textContent=gate.message;return}
  U.user=r.data.user;pairStep(ready)
 };
 const b1=el('button','تسجيل الدخول بكلمة المرور','btn');
 b1.onclick=go;
 const reset=el('button','تعيين / استعادة كلمة المرور','btn');reset.type='button';
 reset.onclick=()=>passwordSetup(c,pick,st,ready);
 c.append(el('h2','أهلًا بيك'),el('p','الدخول متاح للحسابين المحددين فقط، ولكل حساب جهازان كحد أقصى.','hint'),pick,send,code,verify,el('p','أو استخدم كلمة المرور الحالية:','hint'),pw,b1,reset,st)
}
let recoveryScreenOpen=false;
function showRecoveryPassword(ready,session){
 if(recoveryScreenOpen)return;
 recoveryScreenOpen=true;
 const c=authUI(),pw=el('input'),st=el('p','افتح الرابط من بريدك ثم عيّن كلمة مرور جديدة.','hint'),save=el('button','حفظ كلمة المرور','btn primary');
 pw.type='password';pw.autocomplete='new-password';pw.placeholder='كلمة المرور الجديدة (8 أحرف على الأقل)';
 save.onclick=async()=>{
  if(pw.value.length<8){st.textContent='كلمة المرور لازم تكون 8 أحرف على الأقل.';return}
  save.disabled=true;st.textContent='جارٍ حفظ كلمة المرور...';
  const{data,error}=await U.sb.auth.updateUser({password:pw.value});
  if(error){save.disabled=false;st.textContent='تعذّر حفظ كلمة المرور: '+error.message;return}
  const accessToken=(await U.sb.auth.getSession()).data.session?.access_token;
  if(!accessToken){save.disabled=false;st.textContent='تم تحديث كلمة المرور، لكن الجلسة انتهت. سجّل الدخول بكلمة المرور الجديدة.';return}
  const gate=await checkDevice(accessToken);
  if(!gate.ok){await U.sb.auth.signOut();st.textContent=gate.message+' سجّل الدخول بعد حل مشكلة الجهاز.';return}
  U.user=data.user||session.user;history.replaceState(null,document.title,location.pathname+location.search);st.textContent='تم تحديث كلمة المرور بنجاح.';pairStep(ready)
 };
 c.append(el('h2','تعيين كلمة مرور جديدة'),pw,save,st)
}
function passwordSetup(c,pick,st,ready){
 c.querySelectorAll('.otp-step').forEach(n=>n.remove());
 const send=el('button','إرسال كود التحقق للإيميل','btn');
 const code=el('input'),newPw=el('input'),verify=el('button','تأكيد الكود وحفظ كلمة المرور','btn primary');
 code.className='otp-step';newPw.className='otp-step';verify.className='otp-step';
 code.inputMode='numeric';code.autocomplete='one-time-code';code.placeholder='كود التحقق المكوّن من 6 أرقام';
 newPw.type='password';newPw.autocomplete='new-password';newPw.placeholder='كلمة المرور الجديدة (8 أحرف على الأقل)';
 code.hidden=true;newPw.hidden=true;verify.hidden=true;
 send.onclick=async()=>{
  st.textContent='جارٍ إرسال كود التحقق...';
  const{error}=await U.sb.auth.resetPasswordForEmail(pick.value,{redirectTo:window.location.origin+'/'});
  if(error){st.textContent='تعذّر إرسال الكود: '+error.message;return}
  code.hidden=false;newPw.hidden=false;verify.hidden=false;st.textContent='راجع بريد الحساب المختار وأدخل كود التحقق.';
 };
 verify.onclick=async()=>{
  if(!/^\d{6}$/.test(code.value.trim())){st.textContent='اكتب كود التحقق المكوّن من 6 أرقام.';return}
  if(newPw.value.length<8){st.textContent='كلمة المرور لازم تكون 8 أحرف على الأقل.';return}
  st.textContent='جارٍ التحقق...';
  const{data,error}=await U.sb.auth.verifyOtp({email:pick.value,token:code.value.trim(),type:'recovery'});
  if(error||!data.session){st.textContent='الكود غير صحيح أو انتهت صلاحيته.';return}
  const{error:pwError}=await U.sb.auth.updateUser({password:newPw.value});
  if(pwError){st.textContent='تم التحقق، لكن تعيين كلمة المرور فشل: '+pwError.message;return}
  const gate=await checkDevice(data.session.access_token);
  if(!gate.ok){await U.sb.auth.signOut();st.textContent=gate.message+' تواصل لاستبدال جهاز قديم.';return}
  U.user=data.user;st.textContent='تم إعداد كلمة المرور بنجاح.';pairStep(ready)
 };
 c.append(send,code,newPw,verify)
}
async function pairStep(ready){
 const{data,error}=await U.sb.from('pair_members').select('pair_id').eq('user_id',U.user.id).maybeSingle();
 if(error){authUI().append(el('p','تعذّر الاتصال: '+error.message,'err'));return}
 if(data){U.pair=data.pair_id;$('auth')?.remove();return ready()}
 const c=authUI();c.append(el('h2','الحساب غير مرتبط'),el('p','هذا الحساب غير موجود ضمن مساحة Us. المسموح بها. تواصل مع صاحب المساحة.','err'))}
U.logout=async()=>{await U.sb.auth.signOut();location.reload()};
window.US=U})();
