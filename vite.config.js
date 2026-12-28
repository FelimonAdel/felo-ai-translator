import {defineConfig} from 'vite'
export default defineConfig({base:'./',resolve:{alias:{'onnxruntime-web/webgpu':'onnxruntime-web/wasm'}},worker:{format:'es'},build:{target:'es2022',chunkSizeWarningLimit:1300},server:{allowedHosts:true}})
