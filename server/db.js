const mysql = require('mysql2/promise');
require('dotenv').config();

// Railway cung cấp MYSQL_URL hoặc DATABASE_URL
const connectionString = process.env.MYSQL_URL || process.env.DATABASE_URL;

let pool;

if (connectionString) {
    // Dùng connection string (Railway cloud)
    pool = mysql.createPool(connectionString + '?family=0');
} else {
    // Dùng từng biến riêng (local)
    pool = mysql.createPool({
        host:     process.env.DB_HOST     || 'localhost',
        port:     parseInt(process.env.DB_PORT) || 3308,
        user:     process.env.DB_USER     || 'root',
        password: process.env.DB_PASSWORD || '123456',
        database: process.env.DB_NAME     || 'ThietBiDienTu',
        waitForConnections: true,
        connectionLimit:    10,
    });
}

// Kiểm tra kết nối khi khởi động
pool.getConnection()
    .then(conn => {
        console.log('✅ Kết nối MySQL thành công');
        conn.release();
    })
    .catch(err => {
        console.error('❌ Lỗi kết nối MySQL:', err.message, '| code:', err.code);
    });

module.exports = pool;
