import { Boom } from '@hapi/boom';
import { proto } from '../../WAProto/index.js';
import {} from './types.js';
// some extra useful utilities
const indexCache = new WeakMap();
export const getBinaryNodeChildren = (node, childTag) => {
    if (!node || !Array.isArray(node.content))
        return [];
    let index = indexCache.get(node);
    // Build the index once per node
    if (!index) {
        index = new Map();
        for (const child of node.content) {
            let arr = index.get(child.tag);
            if (!arr)
                index.set(child.tag, (arr = []));
            arr.push(child);
        }
        indexCache.set(node, index);
    }
    // Return first matching child
    return index.get(childTag) || [];
};
export const getBinaryNodeChild = (node, childTag) => {
    return getBinaryNodeChildren(node, childTag)[0];
};
export const getAllBinaryNodeChildren = ({ content }) => {
    if (Array.isArray(content)) {
        return content;
    }
    return [];
};
export const getBinaryNodeChildBuffer = (node, childTag) => {
    const child = getBinaryNodeChild(node, childTag)?.content;
    if (Buffer.isBuffer(child) || child instanceof Uint8Array) {
        return child;
    }
};
export const getBinaryNodeChildString = (node, childTag) => {
    const child = getBinaryNodeChild(node, childTag)?.content;
    if (Buffer.isBuffer(child) || child instanceof Uint8Array) {
        return Buffer.from(child).toString('utf-8');
    }
    else if (typeof child === 'string') {
        return child;
    }
};
export const getBinaryNodeChildUInt = (node, childTag, length) => {
    const buff = getBinaryNodeChildBuffer(node, childTag);
    if (buff) {
        return bufferToUInt(buff, length);
    }
};
export const assertNodeErrorFree = (node) => {
    const errNode = getBinaryNodeChild(node, 'error');
    if (errNode) {
        throw new Boom(errNode.attrs.text || 'Unknown error', { data: +errNode.attrs.code });
    }
};
export const reduceBinaryNodeToDictionary = (node, tag) => {
    const nodes = getBinaryNodeChildren(node, tag);
    const dict = nodes.reduce((dict, { attrs }) => {
        if (typeof attrs.name === 'string') {
            dict[attrs.name] = attrs.value || attrs.config_value;
        }
        else {
            dict[attrs.config_code] = attrs.value || attrs.config_value;
        }
        return dict;
    }, {});
    return dict;
};
export const getBinaryNodeMessages = ({ content }) => {
    const msgs = [];
    if (Array.isArray(content)) {
        for (const item of content) {
            if (item.tag === 'message') {
                msgs.push(proto.WebMessageInfo.decode(item.content).toJSON());
            }
        }
    }
    return msgs;
};
function bufferToUInt(e, t) {
    let a = 0;
    for (let i = 0; i < t; i++) {
        a = 256 * a + e[i];
    }
    return a;
}
const tabs = (n) => '\t'.repeat(n);
export function binaryNodeToString(node, i = 0) {
    if (!node) {
        return node;
    }
    if (typeof node === 'string') {
        return tabs(i) + node;
    }
    if (node instanceof Uint8Array) {
        return tabs(i) + Buffer.from(node).toString('hex');
    }
    if (Array.isArray(node)) {
        return node.map(x => tabs(i + 1) + binaryNodeToString(x, i + 1)).join('\n');
    }
    const children = binaryNodeToString(node.content, i + 1);
    const tag = `<${node.tag} ${Object.entries(node.attrs || {})
        .filter(([, v]) => v !== undefined)
        .map(([k, v]) => `${k}='${v}'`)
        .join(' ')}`;
    const content = children ? `>\n${children}\n${tabs(i)}</${node.tag}>` : '/>';
    return tag + content;
}
/** WhatsApp native-flow names that require a specific business stanza. */
export const ORDER_RESPONSE_NAME = Object.freeze({
    review_and_pay: 'order_details',
    review_order: 'order_status',
    payment_info: 'payment_info',
    payment_status: 'payment_status',
    payment_method: 'payment_method'
});
/** Native-flow button names observed in WhatsApp Web interactive messages. */
export const FLOW_NAME = Object.freeze({
    cta_catalog: 'cta_catalog',
    mpm: 'mpm',
    call_request: 'call_permission_request',
    view_catalog: 'automated_greeting_message_view_catalog',
    wa_pay_detail: 'wa_payment_transaction_details',
    send_location: 'send_location'
});
/**
 * Builds the business metadata stanza used alongside WhatsApp list, classic-button,
 * and native-flow payloads. This mirrors observed WhatsApp Web shapes; it does not
 * guarantee that an experimental interaction is enabled for every WhatsApp account.
 */
export const getAdditionalNode = (name) => {
    const lowerName = typeof name === 'string' ? name.toLowerCase() : '';
    const privacyTimestamp = String(Math.floor(Date.now() / 1000) - 77980457);
    const orderResponseName = ORDER_RESPONSE_NAME[lowerName];
    if (orderResponseName) {
        return [{ tag: 'biz', attrs: { native_flow_name: orderResponseName }, content: [] }];
    }
    if (lowerName === 'list') {
        return [{
                tag: 'biz',
                attrs: {},
                content: [{ tag: 'list', attrs: { type: 'product_list', v: '2' } }]
            }];
    }
    if (FLOW_NAME[lowerName] || lowerName === 'interactive' || lowerName === 'buttons') {
        return [{
                tag: 'biz',
                attrs: {
                    actual_actors: '2',
                    host_storage: '2',
                    privacy_mode_ts: privacyTimestamp
                },
                content: [
                    {
                        tag: 'engagement',
                        attrs: { customer_service_state: 'open', conversation_state: 'open' }
                    },
                    {
                        tag: 'interactive',
                        attrs: { type: 'native_flow', v: '1' },
                        content: [{ tag: 'native_flow', attrs: { v: '9', name: FLOW_NAME[lowerName] ?? 'mixed' }, content: [] }]
                    }
                ]
            }];
    }
    return [{
            tag: 'biz',
            attrs: { actual_actors: '2', host_storage: '2', privacy_mode_ts: privacyTimestamp },
            content: []
        }];
};
/**
 * Returns a compatible `<biz>` stanza only when the outgoing payload is an
 * interactive message for which the metadata is relevant. Wrapped message forms
 * are unwrapped without mutating the input.
 */
export const buildInteractiveBizNodes = (input) => {
    if (!input || typeof input !== 'object')
        return [];
    let current = input;
    if (current.message && typeof current.message === 'object')
        current = current.message;
    const seen = new Set();
    for (let i = 0; i < 20 && current && typeof current === 'object' && !seen.has(current); i++) {
        seen.add(current);
        const next = current.deviceSentMessage?.message ||
            current.botForwardedMessage?.message ||
            current.ephemeralMessage?.message ||
            current.viewOnceMessage?.message ||
            current.viewOnceMessageV2?.message ||
            current.viewOnceMessageV2Extension?.message ||
            current.documentWithCaptionMessage?.message ||
            current.editedMessage?.message ||
            current.groupStatusMessage?.message ||
            current.groupStatusMessageV2?.message ||
            current.groupMentionedMessage?.message ||
            current.botInvokeMessage?.message;
        if (!next || typeof next !== 'object' || next === current)
            break;
        current = next;
    }
    if (current.listMessage)
        return getAdditionalNode('list');
    if (current.buttonsMessage)
        return getAdditionalNode('buttons');
    const nativeFlow = current.interactiveMessage?.nativeFlowMessage;
    if (nativeFlow) {
        const names = Array.isArray(nativeFlow.buttons)
            ? nativeFlow.buttons.map((button) => String(button?.name || '').toLowerCase()).filter(Boolean)
            : [];
        const specialName = names.find((buttonName) => ORDER_RESPONSE_NAME[buttonName] || FLOW_NAME[buttonName]);
        return getAdditionalNode(specialName || 'interactive');
    }
    const template = current.templateMessage;
    if (template && (template.hydratedTemplate?.hydratedButtons?.length || template.fourRowTemplate?.buttons?.length)) {
        return getAdditionalNode('buttons');
    }
    return [];
};
//# sourceMappingURL=generic-utils.js.map