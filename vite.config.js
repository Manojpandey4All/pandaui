import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import pkg from './package.json' with { type: 'json' }

// Library build. Every peer dependency is external — the consuming app supplies
// React, MUI, Formik and friends, so the bundle carries only this package's own
// code and none of theirs.
const external = [
  ...Object.keys(pkg.peerDependencies),
  /^@mui\//, /^react\//, /^react-dom\//, 'react/jsx-runtime',
]

export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: resolve(import.meta.dirname, 'src/index.js'),
      formats: ['es'],
      fileName: () => 'ui-kit.js',
    },
    rolldownOptions: { external },
    sourcemap: true,
    // dist/ is committed so the package installs straight from a git URL with
    // no build step on the consumer side.
    emptyOutDir: true,
  },
})
