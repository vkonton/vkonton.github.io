import {songs as paradosiaka,song as defaultSong,statusLabels} from './songs.mjs?v=9';
import {rembetika} from './rembetika.mjs?v=1';

export {defaultSong,statusLabels};
export const collections={paradosiaka,rembetika};
export const getSong=id=>paradosiaka.find(song=>song.id===id)??rembetika.find(song=>song.id===id);
export const collectionFor=song=>rembetika.includes(song)?'rembetika':'paradosiaka';
