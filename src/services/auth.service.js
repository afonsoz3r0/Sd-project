const db = require('../db/knex');
const { hashPassword, verifyPassword } = require('../utils/password');
const { generateToken } = require('../utils/jwt');

class AuthService {
  async register(email, password, name) {
    // Check if user already exists
    const existingUser = await db('users').where({ email }).first();
    if (existingUser) {
      throw new Error('User already exists');
    }

    // Hash password
    const hashedPassword = hashPassword(password);

    // Create user with default VIEW role
    const [user] = await db('users')
      .insert({
        email,
        password_sha256: hashedPassword,
        name,
        role: 'VIEW',
      })
      .returning(['id', 'email', 'name', 'role', 'created_at']);

    return {
      id: user.id,
      email: user.email,
      name: user.name,
    };
  }

  async login(email, password) {
    // Find user
    const user = await db('users').where({ email }).first();
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Verify password
    if (!verifyPassword(password, user.password_sha256)) {
      throw new Error('Invalid credentials');
    }

    // Generate token with userId, role, and email
    const token = generateToken({ 
      userId: user.id, 
      role: user.role,
      email: user.email 
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }
}

module.exports = new AuthService();

