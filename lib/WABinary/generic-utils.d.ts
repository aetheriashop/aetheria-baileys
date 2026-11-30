import { proto } from '../../WAProto/index.js';
import { type BinaryNode } from './types.js';
export declare const getBinaryNodeChildren: (node: BinaryNode | undefined, childTag: string) => BinaryNode[];
export declare const getBinaryNodeChild: (node: BinaryNode | undefined, childTag: string) => BinaryNode | undefined;
export declare const getAllBinaryNodeChildren: ({ content }: BinaryNode) => BinaryNode[];
export declare const getBinaryNodeChildBuffer: (node: BinaryNode | undefined, childTag: string) => Uint8Array<ArrayBufferLike> | Buffer<ArrayBufferLike> | undefined;
export declare const getBinaryNodeChildString: (node: BinaryNode | undefined, childTag: string) => string | undefined;
export declare const getBinaryNodeChildUInt: (node: BinaryNode, childTag: string, length: number) => number | undefined;
export declare const assertNodeErrorFree: (node: BinaryNode) => void;
export declare const reduceBinaryNodeToDictionary: (node: BinaryNode, tag: string) => {
    [_: string]: string;
};
export declare const getBinaryNodeMessages: ({ content }: BinaryNode) => proto.WebMessageInfo[];
export declare function binaryNodeToString(node: BinaryNode | BinaryNode['content'], i?: number): string;
/** WhatsApp native-flow names that require a specific business stanza. */
export declare const ORDER_RESPONSE_NAME: Readonly<Record<string, string>>;
/** Native-flow button names observed in WhatsApp Web interactive messages. */
export declare const FLOW_NAME: Readonly<Record<string, string>>;
/**
 * Builds the business metadata stanza used alongside WhatsApp list, classic-button,
 * and native-flow payloads. This mirrors observed WhatsApp Web shapes; it does not
 * guarantee that an experimental interaction is enabled for every WhatsApp account.
 */
export declare const getAdditionalNode: (name?: string) => BinaryNode[];
/**
 * Returns a compatible `<biz>` stanza only when the outgoing payload is an
 * interactive message for which the metadata is relevant. Wrapped message forms
 * are unwrapped without mutating the input.
 */
export declare const buildInteractiveBizNodes: (input: unknown) => BinaryNode[];
//# sourceMappingURL=generic-utils.d.ts.map