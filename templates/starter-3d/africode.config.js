/**
 * AfriCode Framework Configuration (3D Starter)
 */
export default {
    entry: 'src/index.js',
    server: {
        port: process.env.PORT || 3000,
        host: '0.0.0.0',
        staticDir: 'public',
        cors: true
    },
    directories: {
        src: 'src',
        pages: 'src/pages',
        components: 'src/components',
        styles: 'src/styles',
        build: 'dist'
    },
    database: {
        client: 'sqlite',
        connection: { filename: process.env.DB_FILE || './data.db' },
        useNullAsDefault: true,
        walMode: true
    },
    theme: {
        default: 'dark',
        toggleAttribute: 'data-theme'
    }
};
