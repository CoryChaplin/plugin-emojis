/* global kiwi:true */

// Kiwi imports this small module and calls its default export like a kiwi.plugin() callback.
//
// Mobile operating systems have their own emoji pickers, so the plugin does not install itself
// there, and the picker and emoji data (./plugin.js) are only downloaded when it does. The top-level
// await makes Kiwi's import() wait for that download, so the default export can replace Kiwi's
// modules before the app is mounted.

function isMobile() {
    return /\b(Android|iPhone|iPad|iPod|webOS|Windows Phone|BlackBerry|IEMobile)\b/i.test(navigator.userAgent);
}

const install = kiwi.state.setting('forceShowEmojiPicker') || !isMobile();
const plugin = install ? (await import('./plugin.js')).default : null;

export default function emojisPlugin(kiwiApi, log) {
    if (!plugin) {
        log('Mobile browser detected, not installing the emoji plugin (mobile OSes have their own emoji pickers)');
        return;
    }
    plugin(kiwiApi, log);
}
