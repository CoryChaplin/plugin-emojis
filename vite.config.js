import path from 'node:path';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// EMOJIS_TEST_IIFE=1 builds src/plugin.js as a classic script (var KiwiPluginEmojis, uses kiwi.Vue),
// only to load the plugin in test environments that can't run ES modules (jsdom). The mobile check
// in src/entry.js is skipped. Not meant to be deployed.
const testIife = process.env.EMOJIS_TEST_IIFE === '1';

// Kiwi loads plugins as single scripts, so inject the extracted CSS from the JS instead of
// shipping a separate stylesheet. It goes into the lazily loaded chunk: no styles are added when
// the plugin does not install itself (mobile browsers).
function injectCss() {
    return {
        name: 'plugin-emojis-inject-css',
        apply: 'build',
        enforce: 'post',
        generateBundle(options, bundle) {
            const cssFiles = Object.keys(bundle).filter((name) => name.endsWith('.css'));
            const css = cssFiles.map((name) => bundle[name].source).join('\n');
            cssFiles.forEach((name) => delete bundle[name]);
            if (!css) {
                return;
            }

            const chunks = Object.values(bundle).filter((chunk) => chunk.type === 'chunk');
            const target = chunks.find((chunk) => !chunk.isEntry) || chunks.find((chunk) => chunk.isEntry);
            target.code = 'if (typeof document !== \'undefined\') {' +
                'const s = document.createElement(\'style\'); s.dataset.pluginEmojis = \'styles\';' +
                `s.textContent = ${JSON.stringify(css)}; document.head.appendChild(s); }\n` +
                target.code;
        },
    };
}

export default defineConfig({
    plugins: [vue(), injectCss()],
    define: {
        'process.env.NODE_ENV': JSON.stringify('production'),
    },
    build: {
        // es2022 for the top-level await in src/entry.js
        target: 'es2022',
        outDir: 'dist',
        emptyOutDir: !testIife,
        sourcemap: false,
        lib: {
            entry: path.resolve(testIife ? 'src/plugin.js' : 'src/entry.js'),
            formats: [testIife ? 'iife' : 'es'],
            name: 'KiwiPluginEmojis',
            fileName: () => (testIife ? 'plugin-emojis.test-iife.js' : 'plugin-emojis.mjs'),
        },
        rollupOptions: {
            // Provided by Kiwi at runtime through its import map
            external: ['vue', 'kiwiirc'],
            output: {
                chunkFileNames: 'plugin-emojis-[name].mjs',
                globals: { vue: 'kiwi.Vue', kiwiirc: 'kiwi' },
            },
        },
    },
});
