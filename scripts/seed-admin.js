/**
 * Crea (o reemplaza) el usuario administrador por defecto directamente
 * en db.json, con la contraseña ya hasheada con bcryptjs (la misma
 * librería que usa json-server-auth para verificar el login).
 *
 * Se ejecuta UNA sola vez, antes de levantar la API por primera vez:
 *   npm run seed:admin
 */
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, '..', 'db.json');

const ADMIN = {
  id: 'admin-001',
  nombre: 'Administrador',
  email: 'admin@instituto.com',
  password: 'admin123', // contraseña en texto plano SOLO como entrada, se hashea abajo
  rol: 'admin',
  fechaRegistro: new Date().toISOString(),
};

const db = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));

db.users = (db.users || []).filter((u) => u.rol !== 'admin');
db.users.push({
  ...ADMIN,
  password: bcrypt.hashSync(ADMIN.password, 10),
});

fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));

console.log('✅ Usuario admin creado/actualizado en db.json');
console.log(`   email: ${ADMIN.email}`);
console.log(`   password: ${ADMIN.password}`);
