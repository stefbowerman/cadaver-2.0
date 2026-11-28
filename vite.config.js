import { resolve } from 'path'
import { defineConfig } from 'vite'
import { visualizer } from 'rollup-plugin-visualizer'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const isDev = mode === 'development'
  const entry = process.env.ENTRY || 'app' // ponytail: iife can't do multi-entry, so one build per entry
    
  return {
    plugins: [
      visualizer({
        open: false,
        filename: `stats.${entry}.html`
      }),
      tailwindcss()
    ],


    resolve: {
      alias: {
        '@': resolve(__dirname, '_scripts')
      }
    },

    build: {
      watch: isDev ? {} : null,
      lib: {
        name: entry,
        entry: resolve(__dirname, `_scripts/${entry}.ts`),
        formats: ['iife'], 
        fileName: () => `${entry}.bundle.js`
      },
      outDir: 'assets',
      emptyOutDir: false,

      rollupOptions: {
        output: {
          assetFileNames: (assetInfo) => {
            if (assetInfo.names[0].endsWith('.css')) {
              return `${entry}.bundle.css`
            }

            return '[name][extname]'
          }
        }
      },

      sourcemap: isDev ? 'inline' : false,
      minify: isDev ? false : 'terser',
      terserOptions: {
        compress: {
          drop_debugger: true,
          passes: 2
        }
      },

      cssCodeSplit: false
    }
  }
})