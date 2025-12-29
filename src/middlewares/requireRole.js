/**
 * Middleware to check user roles/permissions with hierarchical access control
 * 
 * Hierarchy: VIEW < EDIT < ADMIN
 * - VIEW: apenas GET (read-only)
 * - EDIT: GET + POST/PUT/DELETE em teams/projects/tasks (mas NÃO users)
 * - ADMIN: tudo + CRUD de users
 * 
 * @param {string[]} requiredRoles - Array of required roles (VIEW, EDIT, ADMIN)
 * @param {object} options - Options for role checking
 * @param {boolean} options.allowUsersCrud - Allow CRUD operations on users (only ADMIN)
 */
function requireRole(...requiredRoles) {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      const userRole = req.user.role;
      const method = req.method.toUpperCase();
      // Get full path - req.baseUrl contains the route prefix (e.g., '/api/users')
      // req.path contains the rest (e.g., '/123' or '/')
      const fullPath = (req.baseUrl || '') + (req.path || '');
      const originalPath = req.originalUrl || fullPath;

      // Define role hierarchy: ADMIN > EDIT > VIEW
      const roleHierarchy = { VIEW: 1, EDIT: 2, ADMIN: 3 };
      const userRoleLevel = roleHierarchy[userRole] || 0;

      // Check if user has at least one of the required roles
      const hasRequiredRole = requiredRoles.some(requiredRole => {
        const requiredRoleLevel = roleHierarchy[requiredRole] || 0;
        return userRoleLevel >= requiredRoleLevel;
      });

      if (!hasRequiredRole) {
        return res.status(403).json({ 
          error: 'Insufficient permissions',
          required: requiredRoles,
          current: userRole,
        });
      }

      // VIEW role: only GET requests allowed
      if (userRole === 'VIEW' && method !== 'GET') {
        return res.status(403).json({ 
          error: 'VIEW role can only perform GET requests',
          method,
        });
      }

      // EDIT role: GET + POST/PUT/DELETE on teams/projects/tasks, but NOT users
      if (userRole === 'EDIT') {
        // Block all write operations on users (GET is already allowed)
        const isUsersPath = fullPath.includes('/users') || originalPath.includes('/users') || req.baseUrl.includes('/users');
        if (isUsersPath && method !== 'GET') {
          return res.status(403).json({ 
            error: 'EDIT role cannot modify users. Only ADMIN can manage users.',
            path: originalPath,
            method,
          });
        }
        // Allow GET, POST, PUT, DELETE on teams, projects, tasks
        if (['POST', 'PUT', 'DELETE'].includes(method)) {
          // Check if path is for teams, projects, or tasks
          const allowedPaths = ['/teams', '/projects', '/tasks'];
          const isAllowedPath = allowedPaths.some(allowedPath => 
            fullPath.includes(allowedPath) || originalPath.includes(allowedPath) || req.baseUrl.includes(allowedPath)
          );
          
          if (!isAllowedPath) {
            return res.status(403).json({ 
              error: 'EDIT role can only modify teams, projects, and tasks',
              path: originalPath,
              method,
            });
          }
        }
      }

      // ADMIN role: full access to everything
      // No additional checks needed

      next();
    } catch (error) {
      return res.status(500).json({ error: 'Error checking permissions' });
    }
  };
}

module.exports = requireRole;
