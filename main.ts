import {mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {decodePng} from './vendor/png.mjs';
import {optimize} from './squeeze.mjs';

const input=process.env.MAKEFUN_INPUT_DIR??'/input';
const output=process.env.MAKEFUN_OUTPUT_DIR??'/output';
for(const id of readdirSync(input).sort()) {
  const image=decodePng(new Uint8Array(readFileSync(join(input,id,'image.png'))));
  if(!image.ok)throw new Error(`${id}/image.png: ${image.why}`);
  const png=optimize(image.rgba,image.width,image.height);
  mkdirSync(join(output,id),{recursive:true});
  writeFileSync(join(output,id,'image.png'),png);
}
