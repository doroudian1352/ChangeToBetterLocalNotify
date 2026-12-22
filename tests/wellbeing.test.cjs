const { test } = require('node:test');
const assert = require('node:assert/strict');
const ts = require('typescript');
const fs = require('node:fs');
const vm = require('node:vm');
// Test the production TS modules with deterministic native/network boundaries.
function load(file, mocks = {}, globals = {}) {
  const module = { exports: {} };
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
  vm.runInNewContext(code, { module, exports: module.exports, require: name => {
    if (!(name in mocks)) throw Error('Unexpected dependency: ' + name); return mocks[name];
  }, setTimeout, clearTimeout, AbortController, console, ...globals }, { filename: file });
  return module.exports;
}
const model = load('src/wellbeing/model.ts');
for (const time of ['00:00','09:30','23:59']) test(`accepts time ${time}`, () => assert.equal(model.isTime(time), true));
for (const time of ['24:00','9:00','12:60','-1:00','09:30x']) test(`rejects time ${time}`, () => assert.equal(model.isTime(time), false));
for (const [target, screen, idKey, id] of [
  [{ actionType:'Activity',activityId:4 },'ActivityDetail','activityId',4],
  [{ actionType:'WatchVideo',usefulDataId:7 },'Media','videoId',7],
  [{ actionType:'StartWriting',helpNeedId:2 },'Writing','helpNeedId',2],
  [{ actionType:'ContinueWriting',experienceId:8 },'Writing','experienceId',8],
]) test(`routes ${target.actionType} to exact destination`, () => {
  const parsed = model.parseTarget(target); assert.ok(parsed);
  const dest = model.destination(parsed); assert.equal(dest.name, screen); assert.equal(dest.params[idKey], id);
});
test('legacy activity payload is supported', () => assert.equal(model.parseTarget({ activityId: 3 }).actionType, 'Activity'));
for (const value of [null, {}, {actionType:'Other'}, {actionType:'WatchVideo',usefulDataId:-1}, {actionType:'StartWriting',experienceId:2}, {actionType:'Activity',activityId:1,usefulDataId:2}, {actionType:'ContinueWriting',experienceId:'4'}, {actionType:'StartWriting',writingOptionId:0}]) {
  test(`rejects malformed notification ${JSON.stringify(value)}`, () => assert.equal(model.parseTarget(value), null));
}
test('home need never implies a writing option', () => assert.equal(model.destination({ actionType:'StartWriting',helpNeedId:1 }).params.writingOptionId, undefined));
function fixture() {
  const store = new Map(); const scheduled = []; const canceled = []; const calls = [];
  const state = { allowed: true, failApi: false, failNative: false, missingRegistration: false, platform: 'android' };
  const storage = { getItem: async k => store.get(k) ?? null, setItem: async (k,v) => { store.set(k,v); }, removeItem: async k => { store.delete(k); } };
  const notifications = {
    SchedulableTriggerInputTypes: { DAILY: 'daily' },
    scheduleNotificationAsync: async v => { if (state.failNative) throw Error('Native scheduling failed'); scheduled.push(v); return 'local-1'; },
    cancelScheduledNotificationAsync: async id => { canceled.push(id); },
    getAllScheduledNotificationsAsync: async () => !state.missingRegistration && scheduled.length && !canceled.includes('local-1') ? [{ identifier: 'local-1' }] : [],
  };
  const api = { addReminder: async (...args) => { calls.push(args); if (state.failApi) throw Error('save failed'); return 42; }, notification: async (...args) => { calls.push(args); } };
  const service = load('src/wellbeing/reminders.ts', {
    'expo-notifications':notifications, '@react-native-async-storage/async-storage':storage,
    'jwt-decode':{ jwtDecode: () => ({ sub:'user-1',exp:9999999999 }) }, 'react-native':{ Platform: { get OS() { return state.platform; } } },
    '../operations/authService':{ getToken: async () => 'token' }, '../NotifyService/setup':{ requestNotificationPermissions: async () => state.allowed }, './api':{api}, './model':model,
  });
  return { service, state, store, scheduled, canceled, calls, storage, notifications };
}
test('daily reminder carries exact target, owner and chosen time', async () => {
  const f = fixture(); await f.service.createReminder({ actionType:'WatchVideo',usefulDataId:7,helpNeedId:2 }, 'A useful video', '21:05');
  assert.equal(f.scheduled[0].trigger.hour,21); assert.equal(f.scheduled[0].trigger.minute,5);
  assert.equal(f.scheduled[0].content.data.usefulDataId,7); assert.equal(f.scheduled[0].content.data.ownerId,'user-1');
  assert.equal(f.calls[0][1],'21:05'); assert.equal(f.calls[0][2],'local-1');
});
test('permission denial does not schedule or save', async () => {
  const f=fixture(); f.state.allowed=false;
  await assert.rejects(f.service.createReminder({actionType:'StartWriting'},'Write','09:00'),/Notifications are off/);
  assert.equal(f.scheduled.length,0); assert.equal(f.calls.length,0);
});

test('native scheduling failure never saves a backend reminder', async () => {
  const f=fixture(); f.state.failNative=true;
  await assert.rejects(f.service.createReminder({actionType:'StartWriting'},'Write','09:00'),/Native scheduling failed/);
  assert.equal(f.calls.length,0);
});

test('missing device registration rolls back and never reports a saved reminder', async () => {
  const f=fixture(); f.state.missingRegistration=true;
  await assert.rejects(f.service.createReminder({actionType:'StartWriting'},'Write','09:00'),/could not register/);
  assert.equal(f.calls.length,0); assert.deepEqual(f.canceled,['local-1']);
  assert.equal((await f.service.localReminderIds()).size,0);
});

test('stale stored notification IDs are not shown as active device reminders', async () => {
  const f=fixture(); f.store.set('wellbeing-reminders:user-1',JSON.stringify(['old-id']));
  assert.equal((await f.service.localReminderIds()).size,0);
});

test('iOS also registers a daily notification before saving', async () => {
  const f=fixture(); f.state.platform='ios';
  await f.service.createReminder({actionType:'ContinueWriting',experienceId:8},'Continue writing','08:45');
  assert.equal(f.scheduled[0].trigger.type,'daily');
  assert.equal(f.scheduled[0].content.sound,true);
  assert.equal(f.calls[0][2],'local-1');
  assert.equal((await f.service.localReminderIds()).has('local-1'),true);
});
test('failed backend save cancels only the newly created reminder', async () => {
  const f=fixture(); f.state.failApi=true;
  await assert.rejects(f.service.createReminder({actionType:'StartWriting'},'Write','09:00'),/save failed/);
  assert.deepEqual(f.canceled,['local-1']); assert.equal((await f.service.localReminderIds()).size,0);
});
test('turning off a reminder preserves unrelated notifications', async () => {
  const f=fixture(); await f.service.createReminder({actionType:'StartWriting'},'Write','09:00');
  await f.service.disableReminder(42,'local-1');
  assert.deepEqual(f.canceled,['local-1']); assert.deepEqual(f.calls[1],[42,'']);
});
test('a remote device reminder cannot be canceled locally', async () => {
  const f=fixture(); await assert.rejects(f.service.disableReminder(42,'remote-id'),/another device/); assert.equal(f.canceled.length,0);
});
test('web cannot claim to schedule device notifications', async () => {
  const f=fixture(); f.state.platform='web'; await assert.rejects(f.service.createReminder({actionType:'StartWriting'},'Write','09:00'),/mobile app/); assert.equal(f.calls.length,0);
});
function apiFixture(response) {
  const calls=[];
  const routes={ WELLBEING_OPTIONS:'/options', WRITING_GUIDES:'/guides', EXPERIENCE:id=>'/entry/'+id, ADD_EXPERIENCE:'/entry', SimpleActivities:'/activities', SKILL_VIDEOS:()=>'/videos' };
  const api=load('src/wellbeing/api.ts', {'../routes/ApiRoute':{API_ROUTES:routes},'../operations/authService':{getToken:async()=> 'secret'}}, {fetch:async(...args)=>{ calls.push(args); return response; }});
  return { ...api,calls };
}
test('entry create keeps classification and source without caller ownership', async () => {
  const f=apiFixture({ok:true,text:async()=> '17'});
  assert.equal(await f.api.saveEntry('A thought',{helpNeedId:2,sourceUsefulDataId:3}),17);
  const body=JSON.parse(f.calls[0][1].body); assert.equal(body.helpNeedId,2); assert.equal(body.sourceUsefulDataId,3); assert.equal(body.userId,undefined); assert.equal(body.writingOptionId,undefined);
});
test('continuing writing updates same entry and supports 204', async () => {
  const f=apiFixture({ok:true,text:async()=> ''}); assert.equal(await f.api.saveEntry('New thought',{},17),17);
  assert.equal(f.calls[0][0],'/entry/17'); assert.equal(f.calls[0][1].method,'PUT');
});
test('401 gives an actionable sign-in error', async () => {
  const f=apiFixture({ok:false,status:401}); await assert.rejects(f.api.options(),/sign in/);
});
test('unavailable writing does not return a fabricated empty entry', async () => {
  const f=apiFixture({ok:false,status:404}); await assert.rejects(f.api.entry(17),/no longer available/);
});
test('need code is encoded and sent to content filter', async () => {
  const f=apiFixture({ok:true,text:async()=> '[]'}); await f.api.videos('feel-calmer'); assert.equal(f.calls[0][0],'/videos?helpNeed=feel-calmer');
});
function navigationFixture() {
  const f=fixture(); let screen='Login'; const actions=[]; let listener; let owner='user-1'; const alerts=[];
  const ref={isReady:()=>true,getCurrentRoute:()=>({name:screen}),navigate:name=>{screen=name;},dispatch:action=>actions.push(action)};
  const nav=load('src/wellbeing/navigation.ts', {
    '@react-navigation/native':{createNavigationContainerRef:()=>ref,StackActions:{push:(name,params)=>({name,params})}},
    'expo-notifications':{DEFAULT_ACTION_IDENTIFIER:'default', addNotificationResponseReceivedListener:fn=>{listener=fn; return {remove(){}};}, getLastNotificationResponseAsync:async()=>null,clearLastNotificationResponseAsync:async()=>{}},
    '@react-native-async-storage/async-storage':f.storage,'react-native':{Alert:{alert:(...a)=>alerts.push(a)}},'./model':model,'./reminders':{ownerId:async()=>owner},
  });
  nav.listenForReminderTaps();
  return {...f,nav,actions,alerts,setScreen:v=>{screen=v;},setOwner:v=>{owner=v;},tap:data=>listener({actionIdentifier:'default',notification:{date:1,request:{identifier:'n1',content:{data}}}})};
}
const settle=()=>new Promise(resolve=>setImmediate(resolve));
test('notification waits for login then opens exact writing once',async()=>{
  const f=navigationFixture(); f.tap({actionType:'ContinueWriting',experienceId:19,ownerId:'user-1'}); await settle();
  assert.equal(f.actions.length,0); f.setScreen('Home'); await f.nav.flushPendingDestination(); await f.nav.flushPendingDestination();
  assert.equal(f.actions.length,1); assert.equal(f.actions[0].params.experienceId,19);
});
test('notification cannot open another account’s writing',async()=>{
  const f=navigationFixture(); f.setScreen('Home'); f.setOwner('user-2'); f.tap({actionType:'ContinueWriting',experienceId:19,ownerId:'user-1'}); await settle();
  assert.equal(f.actions.length,0); assert.equal(f.alerts.length,1);
});
test('duplicate tap delivery navigates once',async()=>{
  const f=navigationFixture(); f.setScreen('Home'); const data={actionType:'WatchVideo',usefulDataId:7,ownerId:'user-1'}; f.tap(data); f.tap(data); await settle(); assert.equal(f.actions.length,1);
});


// Native host rules: primitive children must be under Text, including a literal space.
const jsxRuntime = { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }), Fragment: Symbol('Fragment') };
const nativeHosts = { View:'View',Text:'Text',ScrollView:'ScrollView',TouchableOpacity:'TouchableOpacity',TextInput:'TextInput',Image:'Image',ActivityIndicator:'ActivityIndicator',StyleSheet:{create:x=>x},useWindowDimensions:()=>({width:390,fontScale:1}) };
function assertNativeText(node, inText=false) {
  if (node == null || typeof node === 'boolean') return;
  if (Array.isArray(node)) { node.forEach(child=>assertNativeText(child,inText)); return; }
  if (typeof node === 'string' || typeof node === 'number') { assert.ok(inText, `Raw text outside Text: ${JSON.stringify(node)}`); return; }
  if (typeof node.type === 'function') { assertNativeText(node.type(node.props),inText); return; }
  assertNativeText(node.props?.children, inText || node.type === 'Text');
}
function uiFixture() {
  return load('src/components/Wellbeing/UI.tsx', {
    '../../../assets/images/robin/welcome.png':1,'../../../assets/images/robin/writing.png':2,'../../../assets/images/robin/videos.png':3,'../../../assets/images/robin/reminders.png':4,
    'react/jsx-runtime':jsxRuntime,'react-native':nativeHosts,
    'react-native-paper':{Icon:()=>null},'react-native-safe-area-context':{SafeAreaView:'View'},
    '../../wellbeing/navigation':{navigationRef:{navigate(){}}},
  });
}
test('native rendering guard detects the original raw-space failure',()=>{
  assert.throws(()=>assertNativeText(jsxRuntime.jsx('View',{children:[' ']})),/Raw text/);
});
test('error notice wraps all text, including sign-in and retry state',()=>{
  const ui=uiFixture();
  for(const error of [null,'Unable to connect.','Please sign in again.']) assertNativeText(ui.ErrorNotice({error,retry:()=>{}}));
});
for(const [label, overrides] of [
  ['initial loading',{}], ['API failure',{6:false,7:'Unable to connect.'}],
  ['empty results',{6:false}], ['loaded videos',{2:[{id:7,title:'Start small',durationSeconds:0,videoUrl:'https://example.invalid/video.mp4'}],6:false}],
]) test(`Videos without route params renders safely: ${label}`,()=>{
  let slot=0; const ui=uiFixture();
  const Media=load('src/components/Acts/Media.tsx',{
    'react/jsx-runtime':jsxRuntime,
    react:{useEffect(){},useState:initial=>{const index=slot++; return [index in overrides?overrides[index]:initial,()=>{}];}},
    'react-native':nativeHosts,'../../wellbeing/api':{api:{}},'../../wellbeing/model':model,
    '../Skill/VideoModal':()=>null,'../Wellbeing/UI':ui,'src/logger':{info(){}},
  }).default;
  assertNativeText(Media({route:{key:'Media',name:'Media'},navigation:{navigate(){},setParams(){}}}));
});
test('Home section tiles link independently to all three sections',()=>{
  const ui=uiFixture(); const calls=[];
  const Home=load('src/components/Home.tsx',{'react/jsx-runtime':jsxRuntime,'react-native':nativeHosts,'../wellbeing/model':model,'./Wellbeing/UI':ui}).default;
  const tree=Home({navigation:{navigate:(...args)=>calls.push(args)}});
  assertNativeText(tree);
  function visit(node){ if(!node || typeof node!=='object')return; if(Array.isArray(node)){node.forEach(visit);return;} if(node.props?.accessibilityLabel && ['Videos','Writing','Reminders'].includes(node.props.accessibilityLabel)) node.props.onPress(); visit(node.props?.children); }
  visit(tree); assert.deepEqual(calls.map(c=>c[0]),['Media','Writing','NotificationScreen']);
});

test('Writing dropdown opens, selects one topic, and preserves writing context',()=>{
  let slot=0; const state=[];
  state[0]={helpNeeds:[],writingOptions:[{id:2,code:'my-feelings',title:'Feelings'}]};
  state[1]={helpNeedId:4,sourceUsefulDataId:7}; state[12]=true;
  const Writing=load('src/components/Acts/Writing.tsx',{
    'react/jsx-runtime':jsxRuntime,
    react:{useEffect(){},useState:initial=>{
      const index=slot++; if(!(index in state))state[index]=initial;
      return [state[index],value=>{state[index]=typeof value==='function'?value(state[index]):value;}];
    }},
    'react-native':{...nativeHosts,Alert:{alert(){}}},
    '@react-navigation/native':{usePreventRemove(){}},
    '../../wellbeing/api':{api:{}},'../../wellbeing/model':model,'../Wellbeing/UI':uiFixture(),
  }).default;
  function render(){slot=0;return Writing({route:{},navigation:{}});}
  function find(node,predicate){
    if(!node || typeof node!=='object')return;
    if(Array.isArray(node)){for(const child of node){const found=find(child,predicate);if(found)return found;}return;}
    if(typeof node.type==='function')return find(node.type(node.props),predicate);
    if(predicate(node))return node;return find(node.props?.children,predicate);
  }
  let tree=render(); assertNativeText(tree);
  const combo=()=>find(tree,n=>n.props?.accessibilityRole==='combobox');
  assert.equal(combo().props.accessibilityState.expanded,false);
  assert.equal(find(tree,n=>n.props?.accessibilityRole==='radio'),undefined);
  combo().props.onPress(); tree=render();
  assert.equal(combo().props.accessibilityState.expanded,true);
  find(tree,n=>n.props?.accessibilityRole==='radio' && n.props.children[0].props.children==='How I feel').props.onPress();
  tree=render(); assertNativeText(tree);
  assert.equal(combo().props.accessibilityState.expanded,false);
  assert.equal(combo().props.accessibilityValue.text,'How I feel');
  assert.equal(state[1].writingOptionId,2);assert.equal(state[1].helpNeedId,4);assert.equal(state[1].sourceUsefulDataId,7);
  combo().props.onPress();tree=render();
  find(tree,n=>n.props?.accessibilityRole==='radio' && n.props.children[0].props.children==='Free writing').props.onPress();
  tree=render();assert.equal(combo().props.accessibilityValue.text,'Free writing');assert.equal(state[1].writingOptionId,null);
});
test('mobile session survives restart, renews once after expiry and clears on logout', async () => {
  const protectedData = new Map(), ordinary = new Map();
  let calls = 0, expired = false;
  const start = () => load('src/operations/authService.ts', {
    axios: {post: async (_, body) => {
      assert.equal(body.password, 'test-secret');
      return {data:{isSuccess:true,data:{userId:1,jwtToken:'token' + ++calls}}};
    }},
    '../routes/ApiRoute': {API_ROUTES:{Auth_Login:'/signin'}},
    'jwt-decode': {jwtDecode: token => ({sub:'1',exp:expired && token==='token1' ? 1 : 9999999999})},
    '@react-native-async-storage/async-storage': {getItem:k=>ordinary.get(k),removeItem:k=>ordinary.delete(k),setItem:(k,v)=>ordinary.set(k,v)},
    'expo-secure-store': {isAvailableAsync:()=>true,getItemAsync:k=>protectedData.get(k),setItemAsync:(k,v)=>protectedData.set(k,v),deleteItemAsync:k=>protectedData.delete(k)},
    './utils/storage': {saveUserProfile:p=>ordinary.set('profile',JSON.stringify(p)),clearUserProfile:()=>ordinary.delete('profile')},
  });
  await start().login('user','test-secret');
  const app=start();
  assert.equal(await app.getToken(),'token1');
  assert.equal(calls,1);
  expired=true;
  assert.deepEqual(await Promise.all([app.getToken(),app.getToken()]),['token2','token2']);
  assert.equal(calls,2);
  assert.doesNotMatch(JSON.stringify([...ordinary.values()]),/test-secret|token2/);
  await app.logout();
  assert.equal(await start().getToken(),null);
  assert.equal(protectedData.size,0);
});

test('My writing removes only the confirmed entry after a successful response', async () => {
  let slot=0, confirm, succeed=false;
  const state=[], calls=[];
  state[8]=[{id:17,message:'First'},{id:23,message:'Second'}];
  state[9]='history';
  const Writing=load('src/components/Acts/Writing.tsx',{
    'react/jsx-runtime':jsxRuntime,
    react:{useEffect(){},useState:initial=>{
      const i=slot++; if(!(i in state))state[i]=initial;
      return [state[i],v=>{state[i]=typeof v==='function'?v(state[i]):v;}];
    }},
    'react-native':{...nativeHosts,Alert:{alert:(_,__,buttons)=>{confirm=buttons.find(b=>b.style==='destructive').onPress;}}},
    '@react-navigation/native':{usePreventRemove(){}},
    '../../wellbeing/api':{api:{DeleteEntry:async id=>{calls.push(id);return succeed;}}},
    '../../wellbeing/model':model,'../Wellbeing/UI':uiFixture(),
  }).default;
  function removeButtons(){
    slot=0; const buttons=[];
    function visit(node){
      if(Array.isArray(node))return node.forEach(visit);
      if(node?.props?.label==='Remove')buttons.push(node.props);
      if(node?.props)visit(node.props.children);
    }
    visit(Writing({route:{},navigation:{}})); return buttons;
  }
  removeButtons()[1].onPress();
  assert.deepEqual(calls,[]);
  confirm(); await new Promise(resolve=>setImmediate(resolve));
  assert.equal(removeButtons().length,2);
  succeed=true;
  removeButtons()[1].onPress(); confirm(); await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(calls,[23,23]);
  assert.deepEqual(state[8].map(e=>e.id),[17]);
});
