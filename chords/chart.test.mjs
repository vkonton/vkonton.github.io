import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizeChart,parseChart,repositoryPath,readGithubChart,checkSave,chartParts,withChartKey} from './chart.mjs';
import {songs} from './songs.mjs';
import {collections,collectionFor,getSong,defaultSong,keyLabel,openingKey} from './collections.mjs';
import {SONG_IDS} from './song-ids.mjs';
import {readFile} from 'node:fs/promises';
import {KEYS,parseLine,pitch,songUrl,transposeChord} from './music.mjs';

const id='pano-se-psili-rachoula';
const original='[Dm]Πάνω σε ψηλή ραχούλα\n\n[Dm]κάθεται [E]μια βλαχο[Dm]πούλα.\n';
const changed=original.replace('[Dm]Πάνω','[Am]Πάνω');
test('plain text keeps Greek lyrics and verse boundaries, including CRLF and blank lines',()=>{
  assert.deepEqual(parseChart(original.replaceAll('\n','\r\n')), [['[Dm]Πάνω σε ψηλή ραχούλα'],['[Dm]κάθεται [E]μια βλαχο[Dm]πούλα.']]);
  assert.equal(normalizeChart('  [Dm]πάνω\r\n\r\n'), '[Dm]πάνω\n');
});
test('invalid brackets, chord names and empty or excessive charts are rejected',()=>{
  for(const text of ['', '[Hm]πάνω', '[Dmπάνω', '[Dm]]πάνω','[D[Em]]πάνω','[Djavascript]πάνω','x'.repeat(32001),'x\n'.repeat(201)])
    assert.throws(()=>parseChart(text));
  assert.doesNotThrow(()=>parseChart('[Cmaj7/E]one [F#m7b5]two [Bb7(b9)]three [N.C.]four'));
});
test('edited chords transpose without changing their lyrics or qualities',()=>{
  const [line]=parseChart(changed)[0];
  const segments=parseLine(line);
  assert.equal(transposeChord(segments[0].chord,2,'E'),'Bm');
  assert.equal(segments.map(s=>s.text).join(''),'Πάνω σε ψηλή ραχούλα');
});
test('only the two published collections can be edited and old song links still resolve',()=>{
  assert.equal(repositoryPath(id),'chords/charts/pano-se-psili-rachoula.txt');
  assert.equal(getSong(id),defaultSong);
  assert.equal(songs.length,52);
  assert.equal(collections.rembetika.length,30);
  const all=Object.values(collections).flat();
  assert.equal(new Set(all.map(song=>song.id)).size,82);
  assert.deepEqual([...SONG_IDS].sort(),all.map(song=>song.id).sort());
  for(const [name,entries] of Object.entries(collections)){
    entries.forEach((song,index)=>{
      assert.equal(collectionFor(getSong(song.id)),name);
      assert.equal(song.number,index+1);
      assert.equal(repositoryPath(song.id),'chords/'+song.chart.slice(2));
    });
  }
  for(const invalid of ['../../other-repository','song-00','song-53','song-21','song-01.txt','song-01/../README','rembetika-00','rembetika-31','rembetika-1','rembetika-01.txt']){
    assert.throws(()=>repositoryPath(invalid));
    assert.equal(getSong(invalid),undefined);
  }
});
test('source key metadata keeps unknown lyrics untransposed and separates metadata from verses',()=>{
  assert.deepEqual(chartParts(original,'D'),{body:original.trim(),baseKey:'D'});
  const unknown=withChartKey('Πάνω\n\nκάθεται',null);
  assert.equal(chartParts(unknown,'D').baseKey,null);
  assert.deepEqual(parseChart(unknown),[['Πάνω'],['κάθεται']]);
  const edited=withChartKey('[Am]Πάνω','A');
  assert.equal(chartParts(edited).baseKey,'A');
  assert.deepEqual(parseChart(edited),[['[Am]Πάνω']]);
  assert.throws(()=>parseChart('{key: H}\ntext'));
  assert.deepEqual(parseChart('{key: unknown}\n',{allowEmpty:true}),[]);
  assert.throws(()=>parseChart('{key: unknown}\n'));
});
test('traditional charts remain readable as the owner adds lyrics and chords',async()=>{
  let lyrics=0,scored=0;
  for(const song of songs){
    const text=await readFile(new URL(song.chart,import.meta.url),'utf8');
    const verses=parseChart(text,{allowEmpty:true});
    if(['draft','lyrics'].includes(song.status))assert.ok(verses.length,song.id);
    if(verses.length)lyrics++;
    if(text.includes('['))scored++;
    if(song.number===2){
      assert.equal(chartParts(text).baseKey,'E');
      const chords=verses.flat().flatMap(line=>parseLine(line).filter(s=>s.chord).map(s=>s.chord));
      assert.deepEqual([...new Set(chords)].sort(),['Am','Em','G']);
      assert.equal(song.status,'draft');
      assert.ok(song.arrangementNote,'Source arrangement must be identified above the chart');
    }else if(!verses.length){
      assert.equal(chartParts(text).baseKey,null);
    }
  }
  assert.ok(lyrics>=36);assert.ok(scored>=10);
});
test('ordinary rebetika links restore set keys, shared keys and traditional preferences still win',()=>{
  const expected='Gm Dm Dm Gm D D Dm Bm Gm D Dm B C D Dm D D Em Dm Dm Am Am D Dm Dm Dm Dm A Dm Dm'.split(' ');
  collections.rembetika.forEach((entry,index)=>{
    const key=openingKey(entry,'F',null,'F#');
    assert.equal(keyLabel(entry,key),expected[index]);
    assert.equal(openingKey(entry,entry.baseKey,'Eb','G'),'Eb');
    assert.equal(openingKey(entry,entry.baseKey,'bad','F#'),key);
    const source=new URL(entry.lyrics);
    assert.ok(['www.rebet.gr','www.greekstixoi.gr'].includes(source.hostname));
    assert.match(source.hash,/^#(?:lyrics|post-\d+)$/);
  });
  assert.equal(openingKey(defaultSong,'D',null,'F#'),'F#');
  assert.equal(openingKey(defaultSong,'D','A','F#'),'A');
  assert.equal(openingKey(defaultSong,'D'),'D');
});
test('the three listed minor keys preserve the verse progression',async()=>{
  const song=getSong('rembetika-08');
  const text=await readFile(new URL(song.chart,import.meta.url),'utf8');
  const chords=parseChart(text).flat().filter(line=>/^(\[[^\]]+\]\s*)+$/.test(line)).flatMap(line=>Array.from(line.matchAll(/\[([^\]]+)\]/g),m=>m[1]));
  const {baseKey}=chartParts(text);
  const keys=[song.baseKey,...song.alternativeKeys];
  assert.deepEqual(keys,['B','A','D']);
  const verses=keys.map(key=>chords.slice(0,5).map(c=>transposeChord(c,pitch(key)-pitch(baseKey),key)).join(' '));
  assert.deepEqual(verses,['Bm F#m Bm Em Bm','Am Em Am Dm Am','Dm Am Dm Gm Dm']);
});
test('each rembetika entry has a recording, lyrics, a Kithara chart and transposable chords',async()=>{
  const list=collections.rembetika;
  assert.equal(list[0].title,'Δεν θα ξαναγαπήσω');
  assert.equal(list.at(-1).title,'Προύσα');
  assert.equal(new Set(list.map(s=>s.kithara)).size,30);
  for(const entry of list){
    const text=await readFile(new URL(entry.chart,import.meta.url),'utf8');
    const {baseKey}=chartParts(text,entry.baseKey);
    const lines=parseChart(text).flat();
    assert.ok(KEYS.includes(baseKey),entry.id);
    assert.ok(lines.some(line=>/[Α-ω]/.test(line)&&!line.startsWith('## ')),entry.id);
    assert.ok(lines.some(line=>parseLine(line).some(({chord,text})=>chord&&/[Α-ω]/.test(text))),entry.id+' needs a chord on a sung syllable');
    assert.equal(new URL(entry.kithara).hostname,'kithara.to');
    assert.equal(new URL(entry.youtube).hostname,'www.youtube.com');
    assert.ok(entry.sources.some(s=>s.url===entry.lyrics));
    for(const source of entry.sources)assert.equal(new URL(source.url).protocol,'https:');
    const chords=lines.flatMap(line=>Array.from(line.matchAll(/\[([^\]]+)\]/g),m=>m[1]));
    assert.ok(chords.length>0,entry.id);
    for(const key of KEYS){
      for(const chord of chords){
        const shifted=transposeChord(chord,pitch(key)-pitch(baseKey),key);
        assert.doesNotThrow(()=>parseChart('['+shifted+']'));
      }
      const link=new URL(songUrl('https://vkonton.github.io/chords/',key,entry.id));
      assert.equal(getSong(link.searchParams.get('song')),entry);
      assert.equal(link.searchParams.get('key'),key);
    }
  }
});
test('save detects remote conflicts but recognises a completed commit',()=>{
  assert.deepEqual(checkSave(changed,original,{text:original}),{text:changed,alreadySaved:false});
  assert.throws(()=>checkSave(changed,original,{text:original.replace('[E]','[F]')}),/changed/);
  assert.deepEqual(checkSave(changed,original,{text:changed}),{text:changed,alreadySaved:true});
  assert.throws(()=>checkSave('[H]bad',original,{text:original}));
});
test('read-only GitHub request decodes Greek and verifies file identity',async()=>{
  const payload={path:repositoryPath(id),type:'file',sha:'a'.repeat(40),encoding:'base64',content:Buffer.from(original).toString('base64')};
  const result=await readGithubChart(id,async(url,options)=>{
    assert.equal(options.credentials,'omit');assert.equal(options.cache,'no-store');
    assert.ok(url.startsWith('https://api.github.com/repos/vkonton/vkonton.github.io/contents/chords/charts/'));
    return {ok:true,json:async()=>payload};
  });
  assert.deepEqual(result,{text:original,sha:'a'.repeat(40)});
  await assert.rejects(readGithubChart(id,async()=>({ok:true,json:async()=>({...payload,path:'other.txt'})})));
  await assert.rejects(readGithubChart(id,async()=>({ok:false})),/GitHub/);
});
