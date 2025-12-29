import { UserRole, UserData, UserAll, UserSpecial, UserUsers } from '../../dtos/user.dto';

describe('user.dto', () => {
  describe('UserRole enum', () => {
    it('should have admin role', () => {
      expect(UserRole.admin).toBe('admin');
    });

    it('should have partner role', () => {
      expect(UserRole.partner).toBe('partner');
    });

    it('should have user role', () => {
      expect(UserRole.user).toBe('user');
    });

    it('should have anonymous role', () => {
      expect(UserRole.anonymous).toBe('anonymous');
    });

    it('should have exactly 4 roles', () => {
      const roleValues = Object.values(UserRole);
      expect(roleValues).toHaveLength(4);
    });
  });

  describe('UserAll constant', () => {
    it('should include user, partner, and admin', () => {
      expect(UserAll).toContain(UserRole.user);
      expect(UserAll).toContain(UserRole.partner);
      expect(UserAll).toContain(UserRole.admin);
    });

    it('should not include anonymous', () => {
      expect(UserAll).not.toContain(UserRole.anonymous);
    });

    it('should have exactly 3 roles', () => {
      expect(UserAll).toHaveLength(3);
    });
  });

  describe('UserSpecial constant', () => {
    it('should include partner and admin', () => {
      expect(UserSpecial).toContain(UserRole.partner);
      expect(UserSpecial).toContain(UserRole.admin);
    });

    it('should not include user or anonymous', () => {
      expect(UserSpecial).not.toContain(UserRole.user);
      expect(UserSpecial).not.toContain(UserRole.anonymous);
    });

    it('should have exactly 2 roles', () => {
      expect(UserSpecial).toHaveLength(2);
    });
  });

  describe('UserUsers constant', () => {
    it('should include user and partner', () => {
      expect(UserUsers).toContain(UserRole.user);
      expect(UserUsers).toContain(UserRole.partner);
    });

    it('should not include admin or anonymous', () => {
      expect(UserUsers).not.toContain(UserRole.admin);
      expect(UserUsers).not.toContain(UserRole.anonymous);
    });

    it('should have exactly 2 roles', () => {
      expect(UserUsers).toHaveLength(2);
    });
  });

  describe('UserData interface', () => {
    it('should accept valid user data with required fields', () => {
      const userData: UserData = {
        id: 1,
        email: 'test@example.com',
        role: UserRole.user,
      };

      expect(userData.id).toBe(1);
      expect(userData.email).toBe('test@example.com');
      expect(userData.role).toBe(UserRole.user);
    });

    it('should accept user data with optional username', () => {
      const userData: UserData = {
        id: 1,
        email: 'test@example.com',
        role: UserRole.partner,
        username: 'testuser',
      };

      expect(userData.username).toBe('testuser');
    });

    it('should work with all role types', () => {
      const roles = [UserRole.admin, UserRole.partner, UserRole.user, UserRole.anonymous];

      roles.forEach((role) => {
        const userData: UserData = {
          id: 1,
          email: 'test@example.com',
          role,
        };
        expect(userData.role).toBe(role);
      });
    });
  });
});
