'use strict';
const{test,after}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const{ChineseDictionary}=require('./src/electron/chinese-dictionary.cjs');
const dictionary=new ChineseDictionary({dictionaryPath:path.resolve(__dirname,'resources/ecdict.sqlite')});
after(()=>dictionary.close());
test('all declared forms offer the literal form and every verified lemma',()=>{
  const forms=JSON.parse(fs.readFileSync(path.resolve(__dirname,'resources/verb-inflections.json'),'utf8')).forms;
  let count=0;
  assert.deepEqual(forms.constructor,[]);
  for(const[form,items]of Object.entries(forms)){
    const r=dictionary.lookup(form,{manual:true});
    assert.ok(r.found,form);
    assert.ok(r.entries.some(e=>e.headword===form&&!e.isInflection),form+' original');
    for(const item of items)assert.ok(r.entries.some(e=>e.headword===item.lemma&&e.isInflection),form+' -> '+item.lemma);
    assert.ok(r.entries.every(e=>e.translations.length>0),form+' meanings');if(items.length)count++;
  }
  console.log('Verified complete switch coverage: '+count+' forms');
});
test('asked, atoned and atoning retain their own entries beside the correct base',()=>{
  for(const[form,lemma]of[['asked','ask'],['atoned','atone'],['atoning','atone']]){
    const r=dictionary.lookup(form);assert.deepEqual(r.entries.map(e=>e.headword),[form,lemma]);
    assert.equal(r.entries[0].isVirtual,undefined);
  }
  assert.match(dictionary.lookup('asked').entries[0].translations.join(' '),/卖方要价/);
});
test('alias-only forms expose a grammatical note and reuse existing verb senses',()=>{
  const r=dictionary.lookup('actioned');
  const original=r.entries.find(e=>e.headword==='actioned');
  assert.ok(original.isVirtual);assert.equal(original.phonetic,'');assert.match(original.formNote,/过去式和过去分词/);
  assert.ok(r.entries.some(e=>e.headword==='action'&&e.isInflection));
});
test('homographs, established phrases and unrelated notes remain distinct',()=>{
  assert.ok(dictionary.lookup('found').entries.some(e=>e.headword==='found'));
  assert.ok(dictionary.lookup('found').entries.some(e=>e.headword==='find'));
  assert.equal(dictionary.lookup('saw off').headword,'saw off');
  assert.equal(dictionary.lookup('fed up').headword,'fed up');
  assert.ok(!dictionary.lookup('enhancing').entries.some(e=>e.headword==='etymologize'));
  assert.ok(!dictionary.lookup('barrackings').entries.some(e=>e.headword==='barrack'));
  for(const form of ['apeing','anteing','cacheing','cueing','axeing'])assert.ok(dictionary.lookup(form).entries.length>=2,form);
});

test('derived forms have typed, selectable bases, preserving original meanings',()=>{
  for(const [word,base,label] of [
    ['quietly','quiet','形容词原形'],['happily','happy','形容词原形'],['gently','gentle','形容词原形'],
    ['simply','simple','形容词原形'],['beautifully','beautiful','形容词原形'],['basically','basic','形容词原形'],
    ['flowers','flower','名词单数'],['classes','class','名词单数'],['families','family','名词单数'],
    ['leaves','leaf','名词单数'],['leaves','leave','动词原形'],['children','child','名词单数'],
    ['cities','city','名词单数'],['boxes','box','名词单数'],['mice','mouse','名词单数'],
    ['running','run','动词原形'],['making','make','动词原形'],['lying','lie','动词原形'],
    ['smashing','smash','动词原形'],['studying','study','动词原形'],['swimming','swim','动词原形'],
    ['school buses','school bus','名词单数'],['water lilies','water lily','名词单数'],
    ['mothers-in-law','mother-in-law','名词单数'],['pieces of paper','piece of paper','名词单数'],
    ['days off','day off','名词单数'],['hot air balloons','hot air balloon','名词单数']
  ]) {
    const r=dictionary.lookup(word,{manual:true});
    assert.equal(r.entries?.[0].headword,word,word);
    assert.ok(r.entries.some(e=>e.headword===base&&e.formLabel?.includes(label)),word+' -> '+base);
  }
  assert.match(dictionary.lookup('running').entries[0].translations.join(' '),/跑步/);
  assert.match(dictionary.lookup('hardly').entries[0].translations.join(' '),/几乎不/);
  for(const word of ['family','friendly','only','lovely','series','news','business','king','thing','sing']) {
    assert.ok(!dictionary.lookup(word).entries?.some(e=>e.formLabel),word);
  }
});
test('noun phrase plurals are searchable, suggested, and preserved by the actual phrase detector',()=>{
  const r=dictionary.lookup('Balloon Flowers');
  assert.equal(r.headword,'balloon flowers');
  assert.match(r.translations.join(' '),/桔梗/);
  assert.equal(r.entries[1].headword,'balloon flower');
  assert.ok(dictionary.suggest('balloon flower').includes('balloon flowers'));
  assert.equal(dictionary.lookup('balloon flowerss').found,false);
  const {detectDictionaryPhrases}=require('./src/electron/phrase-utils.cjs');
  const words=['balloon','flowers'].map((text,i)=>({text,x:10+78*i,y:11,width:75,height:21,tokenIndex:i,lineId:'1',confidence:95}));
  const out=detectDictionaryPhrases(words,(s)=>dictionary.lookup(s),5,{preserveWords:true});
  assert.ok(out.some(e=>e.isPhrase&&e.text==='balloon flowers'));
  assert.ok(out.some(e=>e.text==='flowers'));
});
test('smash separates sound, strike, sports, financial and figurative senses without fragmenting synonyms',()=>{
  const tr=dictionary.lookup('smash').translations;
  const pick=(pos,re)=>tr.findIndex(s=>s.startsWith(pos+'.')&&re.test(s));
  const meanings=[/打碎，粉碎/,/哗啦声/,/猛击/,/扣杀/,/破产/,/大获成功/].map(x=>pick('n',x));
  assert.ok(!meanings.includes(-1));
  assert.equal(new Set(meanings).size,meanings.length);
  assert.match(tr[pick('n',/扣杀/)],/扣球，杀球/);
  assert.notEqual(pick('vt',/打碎/),pick('vt',/击溃/));
  assert.notEqual(pick('vi',/碎裂/),pick('vi',/破产/));
  assert.equal(dictionary.lookup('as good as dead').translations.length,1);
});
test('shotgun and related expressions keep independent selectable translations',()=>{
  const meanings=term=>dictionary.lookup(term,{manual:true}).entries.find(e=>e.headword===term && !e.isInflection).translations;
  const list=meanings('shotgun');
  const separate=(rows,patterns)=>{
    const matches=patterns.map(re=>rows.findIndex(x=>re.test(x)));
    assert.ok(!matches.includes(-1),rows.join('\n'));
    assert.equal(new Set(matches).size,patterns.length);
  };
  separate(list,[/^n\. 霰弹枪/,/副驾驶座/,/阵型/,/射击/,/威胁/,/灌下/,/被迫/,/仓促/,/针对性/,/狭长/]);
  assert.doesNotMatch(list.join(''),/媒人/);
  separate(meanings('ride shotgun'),[/副驾驶/,/押车/]);
  separate(meanings('shotgun wedding'),[/奉子成婚/,/妥协/,/合并/]);
  separate(meanings('shotguns'),[/复数/,/第三人称单数/]);
  assert.doesNotMatch(meanings('shotguns').join(''),/婚礼|奉子/);
  assert.ok(dictionary.lookup('shotguns',{manual:true}).entries.some(e=>e.headword==='shotgun'&&e.isInflection));
});
test('different referents, actions and figurative meanings are split while close synonyms stay together',()=>{
  for(const [term,patterns] of [
    ['batter',[/击球员，打击手/,/^n\..*面糊/,/连续猛击/,/重创/,/裹上面糊/]],
    ['coach',[/^n\. 教练/,/辅导老师/,/长途客车/,/四轮大马车/]],
    ['date',[/^n\. 约会$/,/^n\. 约会对象$/,/椰枣/,/海枣树/]],
    ['babyface',[/^n\. 娃娃脸$/,/娃娃脸的人/]],
    ['asks',[/询问/,/请求/,/邀请/,/要价/]],
    ['die',[/^n\. 一颗骰子/,/冲模/,/裸片/]],
    ['branch',[/^n\. 树枝/,/支流/,/分店/,/分部/]],
    ['ran',[/开动（机器）/,/运行（程序）/]],
    ['twilight',[/暮光/,/晨曦/,/衰落期，暮年/]],
  ]){
    const items=dictionary.lookup(term,{manual:true}).entries.find(e=>e.headword===term&&!e.isInflection).translations;
    const indexes=patterns.map(re=>items.findIndex(s=>re.test(s)));
    assert.ok(!indexes.includes(-1),term);
    assert.equal(new Set(indexes).size,patterns.length,term);
  }
});

test('revised entries keep unrelated senses separate and related variants accessible',()=>{
  for(const [word,patterns] of Object.entries({
    bicker:[/斗嘴/,/潺潺而流/,/闪动/,/口角/,/流水声/],
    bickered:[/斗嘴/,/潺潺而流/,/闪动/],
    proactive:[/积极主动/,/事先/,/前摄/],
    attaches:[/附上/,/使馆随员/],
    snake:[/蛇/,/阴险/],
  })){
    const rows=dictionary.lookup(word,{manual:true}).entries.find(e=>e.headword===word&&!e.isInflection).translations;
    const hits=patterns.map(re=>rows.findIndex(row=>re.test(row)));
    assert.ok(!hits.includes(-1),word);
    assert.equal(new Set(hits).size,patterns.length,word);
    if(word==='bicker')assert.equal(rows.length,5);
  }
});
test('constructor and compounds work even with a legacy verb map',()=>{
  const isolated=new ChineseDictionary({dictionaryPath:dictionary.databasePath});
  try {
    isolated.open();
    delete isolated.inflections.constructor;
    for(const word of ['constructor','constructor operation']){
      const result=isolated.lookup(word,{manual:true});
      assert.equal(result.found,true,word);
      assert.equal(result.headword,word);
      assert.equal(result.isInflection,false);
    }
  } finally {isolated.close();}
});
