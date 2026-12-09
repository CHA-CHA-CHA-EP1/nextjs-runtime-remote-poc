import { rspack } from '@rspack/core'
import { ModuleFederationPlugin } from '@module-federation/enhanced/rspack'

export default {
  entry: {},
  mode: 'production',
  output: { path: new URL('./dist/remote', import.meta.url).pathname, publicPath: 'auto', clean: true },
  resolve: { extensions: ['.jsx', '.js'] },
  module: { rules: [{ test: /\.jsx$/, loader: 'builtin:swc-loader',
    options: { jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } } } }] },
  plugins: [new ModuleFederationPlugin({
    name: 'app2', filename: 'remoteEntry.js',
    exposes: { './Reports': './src/exposes.jsx' },
    manifest: true,
  })],
}
