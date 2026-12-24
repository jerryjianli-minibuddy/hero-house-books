/* Paste into the console of aistudio.google.com/generate-speech, after "Create new dialog" and after picking the voice by hand.
   HH.take("goodnight",1) fills in the style and words from pages.json on main, runs it, pauses the playback and resolves when it is ready.
   Then press the Download button with a real click before the next take. One tab per voice; four tabs can run side by side. */
window.HH={
 names:{Mom:"Sulafat",Dad:"Achird",Grandma:"Gacrux",Grandpa:"Algenib"},
 styles:{
  Mom:"A mom reading a bedtime story to her two-year-old. Soft, close, smiling, unhurried, playful on the noises",
  Dad:"A dad reading a bedtime story to his two-year-old. Low, warm, close, a smile in the voice, unhurried, playful on the noises",
  Grandma:"A grandmother in her seventies reading a bedtime story to her grandchild. Gentle, tender, slow, amused, playful on the noises",
  Grandpa:"A grandfather in his seventies reading a bedtime story to his grandchild. Kind, soft, slow, a little gravel, a twinkle, playful on the noises"},
 sleep:ms=>new Promise(r=>setTimeout(r,ms)),
 btn:t=>[...document.querySelectorAll("button")].find(b=>b.getAttribute("aria-label")===t||b.textContent.trim().startsWith(t)),
 set(el,v){el.focus();Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value").set.call(el,v);el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));},
 async fill(book,take){
  const J=await fetch(`https://raw.githubusercontent.com/jerryjianli-minibuddy/hero-house-books/main/tools/voices/${book}/pages.json`,{cache:"no-store"}).then(r=>r.json());
  if(!HH.btn("Speaker 1 - "+HH.names[J.voice]))throw Error(`${book} needs the voice ${HH.names[J.voice]}`);
  const words=J.pages.slice(take>1?J.takes[take-2]:0,J.takes[take-1]).filter(Boolean).join(" <long pause> ");
  HH.btn("Style").click();await HH.sleep(700);
  HH.set(document.querySelector(".daikon-custom-style-textarea"),J.style||HH.styles[J.voice]);await HH.sleep(400);
  const back=document.querySelector(".cdk-overlay-backdrop");if(back)back.click();await HH.sleep(600);
  HH.set([...document.querySelectorAll("textarea")].find(e=>!e.classList.contains("daikon-custom-style-textarea")),words);await HH.sleep(500);},
 async take(book,take){
  HH.ready="";await HH.fill(book,take);HH.btn("Run").click();await HH.sleep(1500);const t=Date.now();
  for(;;){const p=HH.btn("Pause");if(p)p.click();
   if(document.body.innerText.includes("Quota limit reached"))throw Error("quota");
   if(HH.btn("Run")&&HH.btn("Download"))break;
   if(Date.now()-t>240000)throw Error("timeout");await HH.sleep(250);}
  await HH.sleep(1500);const p=HH.btn("Pause");if(p)p.click();return HH.ready=book+take;}
};
