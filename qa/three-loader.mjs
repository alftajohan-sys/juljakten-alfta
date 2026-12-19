import {pathToFileURL} from 'node:url';
import path from 'node:path';
export const T=process.env.JUL_THREE_FILE ? await import(pathToFileURL(path.resolve(process.env.JUL_THREE_FILE)).href) : await import('three');
