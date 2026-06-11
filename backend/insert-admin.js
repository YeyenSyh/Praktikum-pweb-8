const mysql = require('mysql2');
const bcrypt = require('bcrypt');

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'dbperpus'
});

connection.connect(async (err) => {
  if (err) {
    console.error('Connection error:', err);
    process.exit(1);
  }

  try {
    const password = 'admin123';
    const hashedPassword = await bcrypt.hash(password, 10);
    
    console.log('Generated hash:', hashedPassword);
    
    connection.query(
      'INSERT INTO tb_admin (username, password, nama, role) VALUES (?, ?, ?, ?)',
      ['admin', hashedPassword, 'Administrator', 'admin'],
      (err, results) => {
        if (err) {
          console.error('Insert error:', err);
        } else {
          console.log('✓ Admin user created successfully!');
          console.log('Username: admin');
          console.log('Password: admin123');
        }
        connection.end();
        process.exit(0);
      }
    );
  } catch (error) {
    console.error('Error:', error);
    connection.end();
    process.exit(1);
  }
});
