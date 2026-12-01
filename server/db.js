const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
    host:     process.env.DB_HOST     || 'localhost',
    port:     process.env.DB_PORT     || 3306,
    user:     process.env.DB_USER     || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME     || 'ThietBiDienTu',
    waitForConnections: true,
    connectionLimit:    10,
});

// Kiểm tra kết nối khi khởi động
pool.getConnection()
    .then(conn => {
        console.log('✅ Kết nối MySQL thành công');
        conn.release();
    })
    .catch(err => {
        console.error('❌ Lỗi kết nối MySQL:', JSON.stringify({
            message: err.message,
            code:    err.code,
            host:    process.env.DB_HOST,
            port:    process.env.DB_PORT,
            user:    process.env.DB_USER,
            db:      process.env.DB_NAME,
        }));
    });

module.exports = pool;
