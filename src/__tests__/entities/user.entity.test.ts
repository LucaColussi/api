import bcrypt from 'bcrypt';
import UserClass, { Admin, Partner, User } from '../../entities/user.entity';
import { UserRole } from '../../dtos/user.dto';

// Mock bcrypt
jest.mock('bcrypt');

const mockedBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;

describe('User Entities', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('UserClass', () => {
    describe('editable', () => {
      it('should return email and password as editable fields', () => {
        const editable = UserClass.editable();
        
        expect(editable).toContain('email');
        expect(editable).toContain('password');
        expect(editable).toHaveLength(2);
      });
    });

    describe('sanitizeCredentials', () => {
      it('should lowercase email', () => {
        const user = new UserClass();
        user.email = 'TEST@EXAMPLE.COM';
        user.password = 'password123';
        
        mockedBcrypt.hashSync.mockReturnValue('hashed-password');
        
        user.sanitizeCredentials();
        
        expect(user.email).toBe('test@example.com');
      });

      it('should hash password with salt rounds of 12', () => {
        const user = new UserClass();
        user.email = 'test@example.com';
        user.password = 'mypassword';
        
        mockedBcrypt.hashSync.mockReturnValue('hashed-password');
        
        user.sanitizeCredentials();
        
        expect(mockedBcrypt.hashSync).toHaveBeenCalledWith('mypassword', 12);
        expect(user.password).toBe('hashed-password');
      });

      it('should handle mixed case emails', () => {
        const user = new UserClass();
        user.email = 'TeSt@ExAmPlE.CoM';
        user.password = 'password';
        
        mockedBcrypt.hashSync.mockReturnValue('hashed');
        
        user.sanitizeCredentials();
        
        expect(user.email).toBe('test@example.com');
      });
    });

    describe('checkPassword', () => {
      it('should return true for matching password', async () => {
        const user = new UserClass();
        user.password = 'hashed-password';
        
        mockedBcrypt.compare.mockResolvedValue(true as never);
        
        const result = await user.checkPassword('correct-password');
        
        expect(result).toBe(true);
        expect(mockedBcrypt.compare).toHaveBeenCalledWith('correct-password', 'hashed-password');
      });

      it('should return false for non-matching password', async () => {
        const user = new UserClass();
        user.password = 'hashed-password';
        
        mockedBcrypt.compare.mockResolvedValue(false as never);
        
        const result = await user.checkPassword('wrong-password');
        
        expect(result).toBe(false);
      });
    });
  });

  describe('Admin', () => {
    it('should be an instance of UserClass', () => {
      const admin = new Admin();
      
      expect(admin).toBeInstanceOf(UserClass);
    });

    it('should inherit editable fields from UserClass', () => {
      const editable = Admin.editable();
      
      expect(editable).toContain('email');
      expect(editable).toContain('password');
    });
  });

  describe('Partner', () => {
    it('should be an instance of UserClass', () => {
      const partner = new Partner();
      
      expect(partner).toBeInstanceOf(UserClass);
    });

    it('should have username field in editable', () => {
      const editable = Partner.editable();
      
      expect(editable).toContain('email');
      expect(editable).toContain('password');
      expect(editable).toContain('username');
      expect(editable).toHaveLength(3);
    });

    it('should be able to set username', () => {
      const partner = new Partner();
      partner.username = 'TestPartner';
      
      expect(partner.username).toBe('TestPartner');
    });
  });

  describe('User', () => {
    it('should be an instance of UserClass', () => {
      const user = new User();
      
      expect(user).toBeInstanceOf(UserClass);
    });

    it('should have username field in editable', () => {
      const editable = User.editable();
      
      expect(editable).toContain('email');
      expect(editable).toContain('password');
      expect(editable).toContain('username');
      expect(editable).toHaveLength(3);
    });

    it('should be able to set username', () => {
      const user = new User();
      user.username = 'testuser123';
      
      expect(user.username).toBe('testuser123');
    });
  });

  describe('Entity field assignment', () => {
    it('should allow setting all UserClass fields', () => {
      const user = new UserClass();
      
      user.id = 1;
      user.email = 'test@example.com';
      user.password = 'hashedpass';
      user.role = UserRole.user;
      user.created_at = new Date('2024-01-01');
      user.deleted_at = new Date('2024-06-01');
      
      expect(user.id).toBe(1);
      expect(user.email).toBe('test@example.com');
      expect(user.password).toBe('hashedpass');
      expect(user.role).toBe(UserRole.user);
      expect(user.created_at).toEqual(new Date('2024-01-01'));
      expect(user.deleted_at).toEqual(new Date('2024-06-01'));
    });
  });
});
