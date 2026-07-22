import { defineConfig } from '@africode/core';

export default defineConfig({
  name: 'africode-website',
  description: 'The official AfriCode Framework marketing website',
  version: '1.0.0',
  
  src: {
    pages: 'src/pages',
    assets: 'public'
  },
  
  build: {
    outDir: 'dist',
    minify: true,
    sourcemap: false
  },
  
  server: {
    port: 3000,
    host: 'localhost'
  },
  
  theme: {
    primaryColor: '#D4AF37', // African gold
    secondaryColor: '#8B4513', // Earth brown
    accentColor: '#C41E3A', // African red
    neutralColor: '#2C2416'  // Dark brown
  },
  
  patterns: {
    enabled: true,
    background: 'kente', // Use Kente pattern as subtle background
    opacity: 0.03
  }
});
