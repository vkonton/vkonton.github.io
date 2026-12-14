import {parseChart} from './chart.mjs?v=9';

function columns(line){
  const cells=[];
  for(const char of line.normalize('NFC')){
    if(char==='\t'){
      do{cells.push(' ');}while(cells.length%8);
    }else cells.push(char==='\u00a0'?' ':char);
  }
  return cells;
}

// A plain chord line must consist entirely of chord names and optional bar lines.
// Inline [Dm] notation is already formatted and must survive another pass unchanged.
function chordPositions(line){
  if(!line||/[\[\]]/.test(line))return null;
  const tokens=[...columns(line).join('').matchAll(/[^\s|]+/g)];
  if(!tokens.length||tokens.some(([name])=>!/^(?:[A-G]|N\.C\.)/.test(name)))return null;
  try{parseChart(tokens.map(([name])=>'['+name+']').join(' '));}
  catch{return null;}
  return tokens;
}

export function alignChordLines(text){
  const lines=text.replace(/\r\n?/g,'\n').split('\n');
  const chords=lines.map(chordPositions);
  const output=[];
  for(let i=0;i<lines.length;i++){
    const row=chords[i],below=lines[i+1];
    if(!row){output.push(lines[i]);continue;}
    if(!below||chords[i+1]||!/\p{L}/u.test(below)||/^\s*## |[\[\]]/.test(below)){
      output.push(row.map(([name])=>'['+name+']').join(' '));
      continue;
    }
    const cells=columns(below);
    const insertions=new Map();
    for(const token of row){
      let at=token.index;
      while(at<cells.length&&/\s/.test(cells[at]))at++;
      // Keep late changes as separate closing chords if the vocal line has ended.
      at=Math.min(at,cells.length);
      const group=insertions.get(at)||[];
      group.push('['+token[0]+']');
      insertions.set(at,group);
    }
    let aligned='';
    for(let j=0;j<=cells.length;j++){
      const group=insertions.get(j);
      if(group)aligned+=(j===cells.length?' ':'')+group.join(' ');
      aligned+=cells[j]||'';
    }
    output.push(aligned.trim());
    i++;
  }
  const result=output.join('\n');
  parseChart(result);
  return result;
}
