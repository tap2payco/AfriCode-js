/**
 * Njia landing page — AfriCode configuration
 */
export default {
  entry: 'src/index.js',
  server: {
    port: process.env.PORT || 3000,
    host: '0.0.0.0',
    staticDir: 'public',
    cors: true,
  },
  directories: {
    src: 'src',
    pages: 'src/pages',
    components: 'src/components',
    styles: 'src/styles',
    build: 'dist',
  },
  theme: { default: 'dark', toggleAttribute: 'data-theme' },
};
