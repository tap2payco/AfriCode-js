/**
 * AfriCode Framework Configuration
 */
export default {
    // Project entry point
    entry: 'src/index.js',
    
    // Server Configuration
    server: {
        port: process.env.PORT || 3000,
        host: '0.0.0.0',
        staticDir: 'public',
        cors: true
    },
    
    // Directory structure mapping
    directories: {
        src: 'src',
        pages: 'src/pages',
        components: 'src/components',
        styles: 'src/styles',
        build: 'dist'
    },
    
    // Database Configuration (SQLite)
    database: {
        client: 'sqlite',
        connection: {
            filename: process.env.DB_FILE || './data.db'
        },
        useNullAsDefault: true,
        walMode: true // Write-Ahead Logging for performance
    },

    // Theme defaults
    theme: {
        default: 'dark',
        toggleAttribute: 'data-theme'
    }
};
