import {test} from 'node:test';
import assert from 'node:assert/strict';
import {alignChordLines} from './align.mjs';
import {parseLine,transposeChord} from './music.mjs';

test('chord columns become inline changes on Greek syllables, including mid-word changes',()=>{
  const text='Am    E7    Am\r\nΔείξε δρόμο τώρα';
  const aligned=alignChordLines(text);
  assert.equal(aligned,'[Am]Δείξε [E7]δρόμο [Am]τώρα');
  const syllables=alignChordLines('G  D7\nκαλημέρα');
  assert.equal(syllables,'[G]καλ[D7]ημέρα');
  assert.deepEqual(parseLine(syllables).map(({chord,text})=>[transposeChord(chord,2,'A'),text]),[['A','καλ'],['E7','ημέρα']]);
});
test('tabs, nonbreaking spaces and composed letters line up without altering words',()=>{
  assert.equal(alignChordLines('Dm\tGm\nδοκιμή  λέξη'),'[Dm]δοκιμή  [Gm]λέξη');
  assert.equal(alignChordLines('C\u00a0\u00a0G\nε\u0301να δύο'),'[C]ένα [G]δύο');
});
test('headings, intro chords, blank lines and inline notation survive repeated conversion',()=>{
  const text='## Intro\n| Am G | C |\n\n## Verse\nD7    G\nάλλη λέξη\n[C]ναι';
  const expected='## Intro\n[Am] [G] [C]\n\n## Verse\n[D7]άλλη λ[G]έξη\n[C]ναι';
  assert.equal(alignChordLines(text),expected);
  assert.equal(alignChordLines(expected),expected);
  assert.equal(alignChordLines('Am       D7\nλέξη'),'[Am]λέξη [D7]');
  assert.equal(alignChordLines('A song\nλέξη'),'A song\nλέξη');
  assert.throws(()=>alignChordLines('[H]λέξη'));
});
