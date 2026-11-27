const AI_STYLES={
  cartoon:{
    prompt:"cute aesthetic anime cartoon girl with pastel pink headphones, soft glowing bokeh lights, kawaii digital art portrait, vertical wallpaper, high quality",
    c:["#24101c","#36172a","#ec4899","#8b5cf6","#3b182e","#ffffff","#fbcfe8","#f472b6"]
  },
  kpop:{
    prompt:"dreamy kpop aesthetic purple and pink neon stage lights, holographic butterfly sparkles, soft glass reflections, vertical phone wallpaper",
    c:["#1a1029","#2b1a45","#d946ef","#6366f1","#2e1c4a","#ffffff","#f5d0fe","#e879f9"]
  },
  sakura:{
    prompt:"aesthetic cherry blossom sakura petals falling at twilight, soft pink and indigo sky, dreamy anime scenery, vertical wallpaper",
    c:["#21111e","#33192e","#f43f5e","#ec4899","#381b32","#ffffff","#fecdd3","#fb7185"]
  },
  pastel:{
    prompt:"aesthetic pastel cotton candy clouds, soft peach pink and baby blue sunset sky, dreamy minimal art, vertical wallpaper",
    c:["#1e1b2e","#2d2844","#f472b6","#38bdf8","#312c4a","#ffffff","#e0f2fe","#7dd3fc"]
  },
  cyber:{
    prompt:"cyberpunk aesthetic glowing cyan and magenta liquid glass waves, dark futuristic minimal wallpaper, 4k",
    c:["#0b1324","#13213d","#06b6d4","#a855f7","#162647","#ffffff","#bae6fd","#22d3ee"]
  }
};

let loadedImg=null;
const $=id=>document.getElementById(id);
const note=t=>{if($("msg"))$("msg").textContent=t};
function rgb(h){const n=parseInt(h.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255]}
function toHex(r,g,b){return"#"+[r,g,b].map(x=>Math.max(0,Math.min(255,Math.round(x))).toString(16).padStart(2,"0")).join("")}
function rgba(h,a){const[r,g,b]=rgb(h);return`rgba(${r},${g},${b},${a})`}
function lum(h){const[r,g,b]=rgb(h);return(0.299*r+0.587*g+0.114*b)/255}
function argb(h,a){const[r,g,b]=rgb(h),al=Math.max(16,Math.min(245,Math.round(a*255))),u=((al<<24)|(r<<16)|(g<<8)|b)>>>0;return u>0x7FFFFFFF?u-0x100000000:u}

function enforceSafeContrast(){
  const isLight=lum($("c1").value)>0.62;
  if(isLight){
    if(lum($("c5").value)>0.45)$("c5").value="#0f172a";
    if(lum($("c6").value)>0.55)$("c6").value="#334155";
  }else{
    if(lum($("c5").value)<0.55)$("c5").value="#ffffff";
    if(lum($("c6").value)<0.45)$("c6").value="#e2e8f0";
  }
  if($("modeLbl"))$("modeLbl").textContent=isLight?"Light Glass":"Dark Glass";
}

function extractFromWallpaper(img){
  try{
    const cv=document.createElement("canvas");
    cv.width=32;cv.height=32;
    const ctx=cv.getContext("2d");
    ctx.drawImage(img,0,0,32,32);
    const d=ctx.getImageData(0,0,32,32).data;
    let rS=0,gS=0,bS=0,cnt=0,bestSat=-1,accR=236,accG=72,accB=153,secR=139,secG=92,secB=246;
    for(let i=0;i<d.length;i+=4){
      const r=d[i],g=d[i+1],b=d[i+2];
      rS+=r;gS+=g;bS+=b;cnt++;
      const mx=Math.max(r,g,b),mn=Math.min(r,g,b);
      const sat=mx===0?0:(mx-mn)/mx;
      const l=(0.299*r+0.587*g+0.114*b)/255;
      if(sat>bestSat && l>0.24 && l<0.85){
        secR=accR;secG=accG;secB=accB;
        bestSat=sat;accR=r;accG=g;accB=b;
      }
    }
    const aR=rS/cnt,aG=gS/cnt,aB=bS/cnt;
    if((0.299*aR+0.587*aG+0.114*aB)/255>0.65 && parseInt($("sDm").value,10)<28)$("sDm").value=32;
    $("c1").value=toHex(aR*0.18,aG*0.18,aB*0.22);
    $("c2").value=toHex(aR*0.26,aG*0.26,aB*0.32);
    const acc1=toHex(Math.min(255,accR*1.12),Math.min(255,accG*1.12),Math.min(255,accB*1.12));
    const acc2=toHex(Math.min(255,secR*1.12),Math.min(255,secG*1.12),Math.min(255,secB*1.12));
    $("c3").value=acc1;
    $("c9").value=acc2;
    $("c4").value=toHex(aR*0.30,aG*0.30,aB*0.35);
    $("c5").value="#ffffff";
    $("c6").value=toHex(200+accR*0.2,205+accG*0.2,215+accB*0.2);
    $("c7").value=acc1;
  }catch(e){}
  render();
}

function render(){
  enforceSafeContrast();
  const op=$("sOp").value/100,bl=$("sBl").value,dm=$("sDm").value/100,rd=$("sRd").value;
  $("vOp").textContent=Math.round(op*100)+"%";
  $("vBl").textContent=bl+" px";
  $("vDm").textContent=Math.round(dm*100)+"%";
  $("vRd").textContent=rd+" px";
  $("w1").style.filter=$("w2").style.filter=`blur(${bl}px)`;
  $("d1").style.opacity=$("d2").style.opacity=dm;

  const c1=$("c1").value,c2=$("c2").value,c3=$("c3").value,c9=$("c9").value,c4=$("c4").value,c5=$("c5").value,c6=$("c6").value,c7=$("c7").value;
  ["bar1","bar2","srch","minp"].forEach(id=>{$(id).style.background=rgba(c2,op);$(id).style.color=c5});
  $("acc1").style.color=c7;
  ["it1","it2"].forEach(id=>{$(id).style.background=rgba(c1,op);$(id).style.color=c5});
  if($("sub1"))$("sub1").style.color=$("sub2").style.color=c6;
  $("bf").style.background=rgba(c4,op);$("bf").style.color=c5;$("bf").style.borderRadius=`${rd}px ${rd}px ${rd}px 4px`;

  const myTxt=lum(c3)>0.72?"#0f172a":"#ffffff";
  const bOp=Math.min(0.95,op+0.25);
  $("bm").style.background=`linear-gradient(135deg,${rgba(c3,bOp)},${rgba(c9,bOp)})`;
  $("bm").style.color=myTxt;
  $("bm").style.borderRadius=`${rd}px ${rd}px 4px ${rd}px`;
}

// Generate AI Wallpaper via Pollinations (No API Key Needed)
function generateAITheme(customPrompt,presetColors){
  note("✨ AI generating aesthetic wallpaper (4-6s)...");
  const seed=Math.floor(Math.random()*999999);
  const fullPrompt=encodeURIComponent(customPrompt+", aesthetic liquid glass background, soft lighting, 8k");
  const url=`https://image.pollinations.ai/prompt/${fullPrompt}?width=540&height=1170&seed=${seed}&nologo=true`;

  if(presetColors){
    [$("c1").value,$("c2").value,$("c3").value,$("c9").value,$("c4").value,$("c5").value,$("c6").value,$("c7").value]=presetColors;
    render();
  }

  const im=new Image();
  im.crossOrigin="anonymous";
  im.onload=()=>{
    loadedImg=im;
    $("w1").style.backgroundImage=$("w2").style.backgroundImage=`url(${url})`;
    $("fLbl").textContent="AI: "+customPrompt.slice(0,22)+"...";
    extractFromWallpaper(im);
    note("🎨 AI Wallpaper & Glass Colors ready!");
  };
  im.onerror=()=>{
    note("⚠️ AI busy — tap AI Make again!");
  };
  im.src=url;
}

function getWallpaperBytesSync(){
  try{
    const cv=document.createElement("canvas");
    cv.width=540;cv.height=1170;
    const ctx=cv.getContext("2d");
    const bl=parseInt($("sBl").value,10);
    const dm=parseInt($("sDm").value,10)/100;

    if(loadedImg){
      const scale=Math.max(cv.width/loadedImg.width,cv.height/loadedImg.height);
      const w=loadedImg.width*scale,h=loadedImg.height*scale;
      if(bl>0 && "filter" in ctx){
        ctx.save();
        ctx.filter=`blur(${bl*1.5}px)`;
        ctx.drawImage(loadedImg,(cv.width-w)/2-bl*2,(cv.height-h)/2-bl*2,w+bl*4,h+bl*4);
        ctx.restore();
      }else{
        ctx.drawImage(loadedImg,(cv.width-w)/2,(cv.height-h)/2,w,h);
      }
    }else{
      const g=ctx.createLinearGradient(0,0,540,1170);
      g.addColorStop(0,$("c1").value);g.addColorStop(1,$("c2").value);
      ctx.fillStyle=g;ctx.fillRect(0,0,540,1170);
    }

    if(dm>0){
      ctx.fillStyle=`rgba(0,0,0,${dm})`;
      ctx.fillRect(0,0,540,1170);
    }

    const b64=cv.toDataURL("image/jpeg",0.82).split(",")[1];
    const bin=atob(b64);
    const arr=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);
    return arr;
  }catch(e){
    return null;
  }
}

function makeFileSync(){
  enforceSafeContrast();
  const op=$("sOp").value/100;
  const c1=$("c1").value,c2=$("c2").value,c3=$("c3").value,c9=$("c9").value,c4=$("c4").value,c5=$("c5").value,c6=$("c6").value,c7=$("c7").value;

  const ov=argb(c2,0.18),rp=argb(c7,0.24),bg=argb(c1,op);
  const br=argb(c2,Math.min(0.90,op+0.16));
  const solidBg=argb(c1,0.96),popupBg=argb(c2,0.96);
  const mb1=argb(c3,Math.min(0.94,op+0.24));
  const mb2=argb(c9,Math.min(0.94,op+0.24));
  const fb=argb(c4,Math.min(0.88,op+0.14));
  const tx=argb(c5,0.98),sb=argb(c6,0.88),ac=argb(c7,0.98);
  const myBubTxt=lum(c3)>0.72?argb("#0f172a",0.98):-1;
  const badgeTxt=lum(c7)>0.72?argb("#0f172a",0.98):-1;

  const m={
    windowBackgroundWhite:bg,windowBackgroundGray:bg,windowBackgroundGrayShadow:ov,
    chats_background:bg,chats_pinnedOverlay:ov,chats_pinnedIcon:ac,listSelector:rp,
    dialogBackground:popupBg,dialogBackgroundGray:solidBg,dialogTextBlack:tx,
    dialogTextBlue:ac,dialogTextBlue2:ac,dialogTextGray:sb,dialogTextGray2:sb,dialogTextGray3:sb,
    dialogIcon:ac,dialogButton:ac,
    actionBarDefault:br,actionBarDefaultIcon:tx,actionBarDefaultTitle:tx,actionBarDefaultSubtitle:sb,
    actionBarDefaultSelector:rp,actionBarDefaultSearch:tx,actionBarDefaultSearchPlaceholder:sb,
    actionBarDefaultSubmenuBackground:popupBg,actionBarDefaultSubmenuItem:tx,actionBarDefaultSubmenuItemIcon:ac,
    actionBarActionModeDefault:popupBg,actionBarActionModeDefaultIcon:tx,actionBarActionModeDefaultTop:br,
    actionBarActionModeDefaultSelector:rp,actionBarTabActiveText:ac,actionBarTabUnactiveText:sb,
    actionBarTabLine:ac,actionBarTabSelector:rp,
    windowBackgroundWhiteBlackText:tx,windowBackgroundWhiteGrayText:sb,windowBackgroundWhiteGrayText2:sb,
    windowBackgroundWhiteGrayText3:sb,windowBackgroundWhiteGrayText4:sb,windowBackgroundWhiteGrayText5:sb,
    windowBackgroundWhiteGrayText6:sb,windowBackgroundWhiteGrayText7:sb,windowBackgroundWhiteGrayText8:sb,
    windowBackgroundWhiteValueText:ac,windowBackgroundWhiteBlueText:ac,windowBackgroundWhiteBlueText2:ac,
    windowBackgroundWhiteBlueText3:ac,windowBackgroundWhiteBlueText4:ac,windowBackgroundWhiteBlueText5:ac,
    windowBackgroundWhiteBlueText6:ac,windowBackgroundWhiteBlueText7:ac,windowBackgroundWhiteBlueHeader:ac,
    windowBackgroundWhiteLinkText:ac,windowBackgroundWhiteLinkSelection:rp,
    profile_title:tx,profile_status:sb,profile_actionIcon:tx,profile_actionBackground:popupBg,
    profile_actionPressedBackground:rp,profile_verifiedBackground:ac,profile_verifiedCheck:badgeTxt,
    chats_name:tx,chats_nameArchived:sb,chats_nameIcon:ac,chats_message:sb,chats_messageArchived:sb,
    chats_date:sb,chats_unreadCounter:ac,chats_unreadCounterText:badgeTxt,chats_unreadCounterMuted:rp,
    chats_actionMessage:ac,chats_attachMessage:ac,chats_draft:ac,chats_secretName:ac,chats_secretIcon:ac,
    divider:ov,
    chat_outBubble:mb1,chat_outBubbleSelected:mb2,
    chat_outBubbleGradient1:mb1,chat_outBubbleGradient2:mb2,chat_outBubbleGradientAnimated:1,
    chat_outBubbleShadow:ov,chat_messageTextOut:myBubTxt,
    chat_outTimeText:sb,chat_outTimeSelectedText:sb,chat_outSentCheck:ac,chat_outSentCheckSelected:ac,
    chat_outSentClock:sb,chat_outReplyNameText:myBubTxt,chat_outReplyMessageText:myBubTxt,chat_outReplyLine:myBubTxt,
    chat_inBubble:fb,chat_inBubbleSelected:fb,chat_inBubbleShadow:ov,chat_messageTextIn:tx,
    chat_inTimeText:sb,chat_inTimeSelectedText:sb,chat_inReplyNameText:ac,chat_inReplyMessageText:sb,
    chat_inReplyLine:ac,
    chat_serviceBackground:br,chat_serviceBackgroundSelected:br,chat_serviceText:tx,
    chat_messagePanelBackground:br,chat_messagePanelText:tx,chat_messagePanelHint:sb,
    chat_messagePanelIcons:ac,chat_messagePanelSend:ac,chat_emojiPanelBackground:popupBg,
    chat_emojiPanelIcon:sb,chat_emojiPanelIconSelected:ac,chat_emojiPanelBackspace:sb,
    chat_emojiSearchBackground:solidBg,
    switchTrack:rp,switchTrackChecked:ac,switchThumb:tx,switchThumbChecked:tx,
    checkbox:ac,checkboxCheck:badgeTxt,chat_wallpaper:0
  };

  let txt="// AI Liquid Glass Studio - Kie's Palette Edition\n";
  for(const k in m)txt+=k+"="+m[k]+"\n";

  const enc=new TextEncoder();
  const imgBytes=getWallpaperBytesSync();
  const fn=($("tName").value.trim()||"Kies_Palette_Glass").replace(/[^a-zA-Z0-9_-]/g,"_")+".attheme";

  if(imgBytes && imgBytes.length>100){
    const hB=enc.encode(txt+"\nWPS\n"),fB=enc.encode("\nWPE\n");
    const out=new Uint8Array(hB.length+imgBytes.length+fB.length);
    out.set(hB,0);out.set(imgBytes,hB.length);out.set(fB,hB.length+imgBytes.length);
    return new File([out],fn,{type:"application/octet-stream"});
  }
  return new File([txt],fn,{type:"application/octet-stream"});
}

$("bGenAi").onclick=()=>{
  const p=$("aiPrompt").value.trim()||AI_STYLES.cartoon.prompt;
  generateAITheme(p,null);
};

$("aiChips").onclick=e=>{
  const key=e.target.dataset.ai;
  if(!key)return;
  document.querySelectorAll(".chip").forEach(b=>b.classList.toggle("on",b.dataset.ai===key));
  if(key==="random"){
    const keys=Object.keys(AI_STYLES);
    const rk=keys[Math.floor(Math.random()*keys.length)];
    const st=AI_STYLES[rk];
    $("aiPrompt").value=st.prompt;
    generateAITheme(st.prompt,st.c);
    return;
  }
  const st=AI_STYLES[key];
  if(st){
    $("aiPrompt").value=st.prompt;
    generateAITheme(st.prompt,st.c);
  }
};

$("wIn").onchange=e=>{
  const f=e.target.files[0];if(!f)return;
  $("fLbl").textContent=f.name;
  const r=new FileReader();
  r.onload=ev=>{
    $("w1").style.backgroundImage=$("w2").style.backgroundImage=`url(${ev.target.result})`;
    const im=new Image();
    im.onload=()=>{loadedImg=im;extractFromWallpaper(im);note("🎨 Gallery Photo + Auto Colors ready!")};
    im.src=ev.target.result;
  };
  r.readAsDataURL(f);
};

document.querySelectorAll("input[type=color],input[type=range]").forEach(el=>el.oninput=render);

$("bDl").onclick=()=>{
  try{
    const f=makeFileSync();
    const u=URL.createObjectURL(f);
    const a=document.createElement("a");
    a.href=u;a.download=f.name;
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(u),2000);
    note(`✅ Downloaded (${Math.round(f.size/1024)} KB): ${f.name}`);
  }catch(e){
    note("❌ Error: "+e.message);
  }
};

$("bSh").onclick=async()=>{
  try{
    const f=makeFileSync();
    if(navigator.canShare && navigator.canShare({files:[f]})){
      await navigator.share({files:[f],title:f.name});
      note("📤 Shared to Telegram!");
      return;
    }
  }catch(e){}
  $("bDl").click();
};

$("bFx").onclick=()=>{
  if(loadedImg)extractFromWallpaper(loadedImg);
  else enforceSafeContrast();
  render();
  note("🛡️ Contrast & menus locked!");
};

$("jsState").textContent="AI Ready ✓";
render();
