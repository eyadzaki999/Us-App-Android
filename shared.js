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
U.start=async ready=>{try{await start0(ready)}catch(e){const c=authUI();c.append(el('h2','تعذّر التشغيل'),el('p',location.protocol==='file:'?'الموقع مفتوح كملف مباشر (file://) والمتصفح يمنع تسجيل الدخول بهذه الطريقة. انشر المجلد public على استضافة (Netlify Drop أو Vercel) وافتح الرابط، أو شغّله بـ npm run dev.':'خطأ: '+(e.message||e),'err'))}};
async function start0(ready){
 if(!C.url||!C.key||typeof supabase==='undefined'){authUI().append(el('h2','الإعداد ناقص'),el('p','حدّد SUPABASE_URL و SUPABASE_ANON_KEY ثم أعد البناء (راجع README).'));return}
 U.sb=supabase.createClient(C.url,C.key);
 const{data:{session}}=await U.sb.auth.getSession();
 if(!session)return login(ready);U.user=session.user;pairStep(ready)}
function login(ready){const c=authUI(),em=el('input'),pw=el('input'),st=el('p','','hint');em.type='email';em.placeholder='البريد الإلكتروني';em.autocomplete='email';pw.type='password';pw.placeholder='كلمة المرور (6 أحرف على الأقل)';pw.autocomplete='current-password';
const go=async up=>{st.textContent='...';const r=await(up?U.sb.auth.signUp({email:em.value.trim(),password:pw.value}):U.sb.auth.signInWithPassword({email:em.value.trim(),password:pw.value}));if(r.error){st.textContent=r.error.message;return}if(!r.data.session){st.textContent='تحقق من بريدك لتأكيد الحساب ثم سجّل الدخول.';return}U.user=r.data.session.user;pairStep(ready)};
const b1=el('button','تسجيل الدخول','btn primary'),b2=el('button','إنشاء حساب','btn');b1.onclick=()=>go(false);b2.onclick=()=>go(true);
c.append(el('h2','أهلًا بيك'),em,pw,el('div',null,'row'),st);c.children[3].append(b1,b2)}
async function pairStep(ready){
 const{data,error}=await U.sb.from('pair_members').select('pair_id').eq('user_id',U.user.id).maybeSingle();
 if(error){authUI().append(el('p','تعذّر الاتصال: '+error.message,'err'));return}
 if(data){U.pair=data.pair_id;$('auth')?.remove();return ready()}
 const c=authUI(),st=el('p','','hint'),code=el('input');code.placeholder='كود المساحة من الطرف الآخر';
 const mk=el('button','إنشاء مساحة جديدة','btn primary'),jn=el('button','انضمام بالكود','btn');
 mk.onclick=async()=>{const r=await U.sb.rpc('create_pair');if(r.error){st.textContent=r.error.message;return}pairStep(ready)};
 jn.onclick=async()=>{const r=await U.sb.rpc('join_pair',{p_pair:code.value.trim()});if(r.error){st.textContent=r.error.message;return}pairStep(ready)};
 c.append(el('h2','ربط الحسابين'),el('p','أول حساب ينشئ المساحة ويرسل الكود للثاني (حد أقصى حسابين).','hint'),mk,el('hr'),code,jn,st)}
U.logout=async()=>{await U.sb.auth.signOut();location.reload()};
window.US=U})();
