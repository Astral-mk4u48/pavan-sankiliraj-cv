import 'dotenv/config'
import restart from 'vite-plugin-restart'
import wasm from 'vite-plugin-wasm'
import { nodePolyfills } from 'vite-plugin-node-polyfills'

export default {
    root: 'sources/',
    envDir: '../',
    publicDir: '../static/',
    base: './',
    server: {
        host: true,
        open: true
    },
    build: {
        outDir: '../../public/world',
        emptyOutDir: true,
        sourcemap: false,
        target: 'esnext'
    },
    plugins: [
        wasm(),
        restart({ restart: [ '../static/**' ] }),
        nodePolyfills()
    ]
}
