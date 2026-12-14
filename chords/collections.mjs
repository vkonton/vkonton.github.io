import {songs as paradosiaka,song as defaultSong,statusLabels} from './songs.mjs?v=9';
import {rembetika} from './rembetika.mjs?v=2';
import {normalizeKey} from './music.mjs?v=8';

export {defaultSong,statusLabels};
export const collections={paradosiaka,rembetika};
export const getSong=id=>paradosiaka.find(song=>song.id===id)??rembetika.find(song=>song.id===id);
export const collectionFor=song=>rembetika.includes(song)?'rembetika':'paradosiaka';

export function keyLabel(song,key){
  if(!key)return '';
  return key+(song.minor?'m':'');
}

// A shared link can override the set key. Only the traditional book remembers
// the last transposition when opening a fresh link without a key.
export function openingKey(song,sourceKey,selected,saved){
  return normalizeKey(selected)??(collectionFor(song)==='rembetika'
    ? song.baseKey
    : normalizeKey(saved)??sourceKey);
}
