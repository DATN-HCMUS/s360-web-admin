import type { User } from 'shared/types/user';
import { getDefaultPermissions } from 'shared/access-control';
import { createDevAccessToken, resolveDevRoleFromEmail } from '../api/devAuth';

// ==============================|| MOCK USERS DATABASE ||============================== //

interface MockUser {
  email: string;
  password: string;
  user: User;
}

export const MOCK_USERS: MockUser[] = [
  {
    email: 'club@example.com',
    password: 'Password123!',
    user: {
      id: 'club-mgr-1',
      name: 'Trưởng nhóm CLB',
      email: 'club@example.com',
      role: 'manager_clubs',
      permissions: getDefaultPermissions('manager_clubs'),
      avatar: 'https://i.pravatar.cc/150?img=12',
      createdAt: new Date().toISOString()
    }
  },
  {
    email: 'admin@example.com',
    password: 'Password123!',
    user: {
      id: '1',
      name: 'Admin User',
      email: 'admin@example.com',
      role: 'admin',
      permissions: getDefaultPermissions('admin'),
      avatar: 'https://i.pravatar.cc/150?img=1',
      createdAt: new Date().toISOString()
    }
  },
  {
    email: 'manager@example.com',
    password: 'Password123!',
    user: {
      id: '2',
      name: 'Manager User',
      email: 'manager@example.com',
      role: 'manager',
      permissions: [
        ...getDefaultPermissions('manager'),
        'users.create' // Extra permission
      ],
      avatar: 'https://i.pravatar.cc/150?img=2',
      createdAt: new Date().toISOString()
    }
  },
  {
    email: 'mod@example.com',
    password: 'Password123!',
    user: {
      id: '3',
      name: 'Moderator User',
      email: 'mod@example.com',
      role: 'mod',
      permissions: getDefaultPermissions('mod'),
      avatar: 'https://i.pravatar.cc/150?img=3',
      createdAt: new Date().toISOString()
    }
  },
  {
    email: 'user@example.com',
    password: 'Password123!',
    user: {
      id: '4',
      name: 'Regular User',
      email: 'user@example.com',
      role: 'user',
      permissions: getDefaultPermissions('user'),
      avatar: 'https://i.pravatar.cc/150?img=4',
      createdAt: new Date().toISOString()
    }
  },
  {
    email: 'hr@example.com',
    password: 'Password123!',
    user: {
      id: '9',
      name: 'HR User',
      email: 'hr@example.com',
      role: 'hr',
      permissions: getDefaultPermissions('hr'),
      avatar: 'https://i.pravatar.cc/150?img=9',
      createdAt: new Date().toISOString()
    }
  },
  // Demo: Same role (manager), different permissions
  {
    email: 'manager-limited@example.com',
    password: 'Password123!',
    user: {
      id: '5',
      name: 'Manager Limited',
      email: 'manager-limited@example.com',
      role: 'manager',
      permissions: [
        'users.read',
        'posts.read',
        'posts.create',
        'posts.update'
        // No users.create, users.delete, or settings.manage
      ],
      avatar: 'https://i.pravatar.cc/150?img=5',
      createdAt: new Date().toISOString()
    }
  },
  {
    email: 'manager-full@example.com',
    password: 'Password123!',
    user: {
      id: '6',
      name: 'Manager Full Access',
      email: 'manager-full@example.com',
      role: 'manager',
      permissions: [
        ...getDefaultPermissions('manager'),
        'users.create',
        'users.delete',
        'settings.manage'
        // Extra powerful permissions
      ],
      avatar: 'https://i.pravatar.cc/150?img=6',
      createdAt: new Date().toISOString()
    }
  },
  // Demo: Same role (mod), different permissions
  {
    email: 'mod-basic@example.com',
    password: 'Password123!',
    user: {
      id: '7',
      name: 'Mod Basic',
      email: 'mod-basic@example.com',
      role: 'mod',
      permissions: [
        'posts.read',
        'comments.read',
        'comments.moderate'
        // Can only moderate, not delete
      ],
      avatar: 'https://i.pravatar.cc/150?img=7',
      createdAt: new Date().toISOString()
    }
  },
  {
    email: 'mod-senior@example.com',
    password: 'Password123!',
    user: {
      id: '8',
      name: 'Mod Senior',
      email: 'mod-senior@example.com',
      role: 'mod',
      permissions: [
        ...getDefaultPermissions('mod'),
        'posts.delete',
        'comments.delete',
        'users.update' // Can edit user profiles
      ],
      avatar: 'https://i.pravatar.cc/150?img=8',
      createdAt: new Date().toISOString()
    }
  }
];

// ==============================|| MOCK AUTH SERVICE ||============================== //

// Simulate API delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Mock login function
export const mockLogin = async (email: string, password: string): Promise<{ user: User; token: string }> => {
  await delay(800); // Simulate network delay

  const mockUser = MOCK_USERS.find((u) => u.email === email && u.password === password) ?? MOCK_USERS.find((u) => u.email === email);

  if (!mockUser && import.meta.env.DEV) {
    const role = resolveDevRoleFromEmail(email);
    return {
      user: {
        id: 'dev-adhoc',
        name: email.split('@')[0] || 'Dev User',
        email,
        role,
        permissions: getDefaultPermissions(role),
        createdAt: new Date().toISOString()
      },
      token: createDevAccessToken(role)
    };
  }

  if (!mockUser) {
    throw new Error('Invalid email or password');
  }

  const token = createDevAccessToken(mockUser.user.role);

  return {
    user: mockUser.user,
    token
  };
};

// Mock get current user
export const mockGetCurrentUser = async (token: string): Promise<User> => {
  await delay(300);

  // Extract user ID from token
  const userId = token.split('_')[2];
  const mockUser = MOCK_USERS.find((u) => u.user.id === userId);

  if (!mockUser) {
    throw new Error('Invalid token');
  }

  return mockUser.user;
};

// Mock logout
export const mockLogout = async (): Promise<void> => {
  await delay(200);
  // Just simulate logout, no actual action needed for mock
};
