/**
 * ThePibes — Database Seed Script
 * Run: npm run seed
 */
const db = require('../services/db');
const config = require('../config');

const TABLES = [
  `CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    profile_photo VARCHAR(500) DEFAULT NULL,
    bio TEXT DEFAULT NULL,
    instagram VARCHAR(100) DEFAULT NULL,
    discord VARCHAR(100) DEFAULT NULL,
    spotify VARCHAR(100) DEFAULT NULL,
    facebook VARCHAR(100) DEFAULT NULL,
    steam VARCHAR(100) DEFAULT NULL,
    github VARCHAR(100) DEFAULT NULL,
    cv_url VARCHAR(500) DEFAULT NULL,
    linkedin VARCHAR(100) DEFAULT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  )`,

  `CREATE TABLE IF NOT EXISTS roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(200)
  )`,

  `CREATE TABLE IF NOT EXISTS user_roles (
    user_id INT NOT NULL,
    role_id INT NOT NULL,
    assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    assigned_by INT,
    PRIMARY KEY (user_id, role_id)
  )`,

  `CREATE TABLE IF NOT EXISTS friend_profiles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    role_name VARCHAR(50) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    short_description VARCHAR(500),
    full_bio TEXT,
    cover_image VARCHAR(500),
    pose_image VARCHAR(500),
    favorite_game VARCHAR(100),
    favorite_song VARCHAR(200),
    fun_fact TEXT,
    user_id INT DEFAULT NULL
  )`,

  `CREATE TABLE IF NOT EXISTS posts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(300) NOT NULL,
    body LONGTEXT NOT NULL,
    category VARCHAR(50) DEFAULT 'general',
    is_pinned TINYINT(1) DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  )`,

  `CREATE TABLE IF NOT EXISTS post_media (
    id INT AUTO_INCREMENT PRIMARY KEY,
    post_id INT NOT NULL,
    media_type VARCHAR(10) NOT NULL,
    url VARCHAR(500) NOT NULL,
    storage_file_id INT,
    order_index INT DEFAULT 0
  )`,

  `CREATE TABLE IF NOT EXISTS comments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    post_id INT NOT NULL,
    user_id INT NOT NULL,
    body TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`,

  `CREATE TABLE IF NOT EXISTS game_servers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    game_name VARCHAR(100) NOT NULL,
    game_icon VARCHAR(500),
    description TEXT,
    connection_host VARCHAR(200) NOT NULL,
    connection_port INT DEFAULT 0,
    connection_extra TEXT,
    steps_to_connect TEXT,
    max_players INT DEFAULT 0,
    current_players INT DEFAULT 0,
    added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    added_by INT,
    is_active TINYINT(1) DEFAULT 1
  )`,

  `CREATE TABLE IF NOT EXISTS server_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    game_name VARCHAR(100) NOT NULL,
    game_icon VARCHAR(500),
    description TEXT,
    reason TEXT,
    status VARCHAR(20) DEFAULT 'pending',
    admin_note TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    resolved_at DATETIME,
    resolved_by INT
  )`,

  `CREATE TABLE IF NOT EXISTS events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    event_date DATE NOT NULL,
    event_time TIME,
    created_by INT NOT NULL,
    is_birthday TINYINT(1) DEFAULT 0,
    birthday_user_role VARCHAR(50),
    cover_image VARCHAR(500),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`
];

async function seed() {
  console.log('🔧 Creating tables...');
  for (const sql of TABLES) {
    try {
      await db.query(sql);
      const match = sql.match(/CREATE TABLE IF NOT EXISTS (\w+)/);
      console.log(`  ✅ ${match ? match[1] : 'table'}`);
    } catch (err) {
      console.error(`  ❌ Error:`, err.message);
    }
  }

  // Seed roles
  console.log('\n🎭 Seeding roles...');
  const roleDescriptions = {
    user: 'Usuario registrado por defecto',
    admin: 'Administrador con acceso total',
    Gabo: 'Perfil de Gabo', Lauty: 'Perfil de Lauty',
    Octavio: 'Perfil de Octavio', Giannino: 'Perfil de Giannino',
    Agus: 'Perfil de Agus', Franco: 'Perfil de Franco'
  };

  for (const [name, desc] of Object.entries(roleDescriptions)) {
    try {
      const exists = await db.selectOne('roles', 'name = ?', [name]);
      if (!exists) {
        await db.insert('roles', { name, description: desc });
        console.log(`  ✅ Role: ${name}`);
      } else {
        console.log(`  ⏭️  Role: ${name} (ya existe)`);
      }
    } catch (err) {
      console.error(`  ❌ Role ${name}:`, err.message);
    }
  }

  // Seed friend profiles
  console.log('\n👥 Seeding friend profiles...');
  for (const friend of config.FRIEND_PROFILES) {
    try {
      const exists = await db.selectOne('friend_profiles', 'role_name = ?', [friend.role]);
      if (!exists) {
        await db.insert('friend_profiles', {
          role_name: friend.role,
          display_name: friend.displayName,
          short_description: friend.shortDesc
        });
        console.log(`  ✅ Profile: ${friend.displayName}`);
      } else {
        console.log(`  ⏭️  Profile: ${friend.displayName} (ya existe)`);
      }
    } catch (err) {
      console.error(`  ❌ Profile ${friend.displayName}:`, err.message);
    }
  }

  console.log('\n🎉 Seed completed!\n');
  process.exit(0);
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
