/**
 * ThePibes — Make Admin Script
 * Uso: node scripts/make-admin.js <email_del_usuario>
 */
const db = require('../services/db');

async function makeAdmin() {
  const email = process.argv[2];

  if (!email) {
    console.error('❌ Error: Debes proporcionar el email del usuario.');
    console.log('Uso correcto: node scripts/make-admin.js usuario@email.com');
    process.exit(1);
  }

  try {
    // Buscar al usuario
    const user = await db.selectOne('users', 'email = ?', [email]);
    if (!user) {
      console.error(`❌ Error: No se encontró ningún usuario con el email "${email}".`);
      process.exit(1);
    }

    // Buscar el rol admin
    const adminRole = await db.selectOne('roles', "name = 'admin'");
    if (!adminRole) {
      console.error('❌ Error: El rol "admin" no existe en la base de datos. Ejecuta el seed primero.');
      process.exit(1);
    }

    // Verificar si ya es admin
    const existingRole = await db.selectOne('user_roles', 'user_id = ? AND role_id = ?', [user.id, adminRole.id]);
    if (existingRole) {
      console.log(`⚠️ El usuario ${user.username} (${email}) ya es administrador.`);
      process.exit(0);
    }

    // Asignar el rol
    await db.insert('user_roles', {
      user_id: user.id,
      role_id: adminRole.id
    });

    console.log(`✅ ¡Éxito! Se ha otorgado el rol de ADMINISTRADOR a ${user.username} (${email}).`);
    process.exit(0);

  } catch (err) {
    console.error('❌ Ocurrió un error al asignar el rol:', err.message);
    process.exit(1);
  }
}

makeAdmin();
