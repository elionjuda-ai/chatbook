import { defineConfig } from 'vite'
import { resolve } from 'node:path'
import dts from 'vite-plugin-dts'

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      formats: ['es', 'cjs'],
      fileName: (format) => `index.${format === 'es' ? 'js' : 'cjs'}`,
    },
    rollupOptions: {
      external: ['react', 'react/jsx-runtime', '@chatbook/core'],
      output: {
        assetFileNames: (asset) =>
          asset.name?.endsWith('.css') ? 'chatbook.css' : '[name][extname]',
      },
    },
    sourcemap: true,
    minify: false,
  },
  plugins: [
    dts({
      entryRoot: 'src',
      include: ['src/**/*'],
      exclude: ['src/**/*.test.tsx', 'src/**/*.test.ts'],
      tsconfigPath: resolve(__dirname, 'tsconfig.json'),
    }),
  ],
})
