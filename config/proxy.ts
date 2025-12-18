export default {
    '/api': {
        target: 'http://localhost:8000', // Replace with your actual backend URL
        changeOrigin: true,
        pathRewrite: { '^/api': '' },
    },
};
