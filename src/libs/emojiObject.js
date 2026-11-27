import * as config from '../config.js';

const transparentGif = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

/**
 * Build the emoji object Kiwi's EmojiProvider API deals in, from an emoji-mart emoji
 *
 * Kiwi uses `url`, `imgProps` and `ircValue` (the text sent for the emoji, see Kiwi's lexical
 * EmojiNode), the message list uses `ascii`, and this plugin's blockToHtml() uses `mart`.
 * @param {Object} emojiRaw emoji-mart emoji
 * @param {string} match The text the emoji stands for
 * @param {number} index Position of the match in the word
 * @param {string} [ircValue] Text to send for the emoji, `match` by default
 */
export function makeEmojiObj(emojiRaw, match, index, ircValue = match) {
    const emojiObj = {
        ascii: match,
        ircValue,
        code: emojiRaw.unified || emojiRaw.id,
        url: transparentGif,
        imgProps: {
            // background-size: the emoji-mart sheet, whatever order the stylesheets load in
            style: `background-position: ${emojiRaw.getPosition()}; background-size: 6100%; height: 1.2em; vertical-align: -0.3em;`,
            // Kiwi's input applies imgProps to its own emoji element: keep its emoji-node class
            className: `emoji-node emoji-set-${config.setting('emojiSet')} emoji-type-image`,
        },
        matchDetail: {
            index,
            match,
        },
    };

    if (emojiRaw.imageUrl) {
        emojiObj.url = emojiRaw.imageUrl;
        emojiObj.imgProps = {};
    }

    // Not enumerable: Kiwi's input serialises its emoji nodes (drafts, history) to JSON, and the
    // emoji-mart object does not need to be part of that
    Object.defineProperty(emojiObj, 'mart', { value: emojiRaw, enumerable: false });

    return emojiObj;
}
