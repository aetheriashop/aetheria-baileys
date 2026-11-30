import makeWASocket from './Socket/index.js';
import { printClarissaBaileysWelcome } from './Utils/terminal-welcome.js';
export * from '../WAProto/index.js';
export * from './Utils/index.js';
export * from './Types/index.js';
export * from './Defaults/index.js';
export * from './WABinary/index.js';
export * from './WAM/index.js';
export * from './WAUSync/index.js';
export * from './MessageBuilder/index.js';
export * from './Extensions/advanced.js';
export * from './Extensions/interactive.js';
export * from './Extensions/experimental.js';
export { makeWASocket };
export default makeWASocket;
printClarissaBaileysWelcome();
//# sourceMappingURL=index.js.map