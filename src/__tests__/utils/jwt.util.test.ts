import jwt from 'jsonwebtoken';
import { verifyUser, signUser, signPartner } from '../../utils/jwt.util';

// Mock jsonwebtoken
jest.mock('jsonwebtoken');

const mockedJwt = jwt as jest.Mocked<typeof jwt>;

describe('jwt.util', () => {
  const secretKey = 'super-secret'; // Default secret from the module
  
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('signUser', () => {
    it('should sign a user payload with 1 day expiration', () => {
      const payload = { id: 1, email: 'test@example.com', role: 'user' };
      const expectedToken = 'signed-user-token';
      
      mockedJwt.sign.mockReturnValue(expectedToken as any);
      
      const result = signUser(payload);
      
      expect(result).toBe(expectedToken);
      expect(mockedJwt.sign).toHaveBeenCalledWith(
        payload,
        secretKey,
        { expiresIn: '1 day' }
      );
    });

    it('should handle empty payload', () => {
      const payload = {};
      const expectedToken = 'empty-payload-token';
      
      mockedJwt.sign.mockReturnValue(expectedToken as any);
      
      const result = signUser(payload);
      
      expect(result).toBe(expectedToken);
      expect(mockedJwt.sign).toHaveBeenCalledWith(
        payload,
        secretKey,
        { expiresIn: '1 day' }
      );
    });
  });

  describe('signPartner', () => {
    it('should sign a partner payload with 7 day expiration', () => {
      const payload = { email: 'partner@example.com', username: 'partner1' };
      const expectedToken = 'signed-partner-token';
      
      mockedJwt.sign.mockReturnValue(expectedToken as any);
      
      const result = signPartner(payload);
      
      expect(result).toBe(expectedToken);
      expect(mockedJwt.sign).toHaveBeenCalledWith(
        payload,
        secretKey,
        { expiresIn: '7 day' }
      );
    });
  });

  describe('verifyUser', () => {
    it('should verify and return user data from valid token', () => {
      const expectedUser = { id: 1, email: 'test@example.com', role: 'user' };
      const token = 'valid-token';
      
      mockedJwt.verify.mockReturnValue(expectedUser as any);
      
      const result = verifyUser(token);
      
      expect(result).toEqual(expectedUser);
      expect(mockedJwt.verify).toHaveBeenCalledWith(token, secretKey);
    });

    it('should throw error for invalid token', () => {
      const token = 'invalid-token';
      
      mockedJwt.verify.mockImplementation(() => {
        throw new Error('jwt malformed');
      });
      
      expect(() => verifyUser(token)).toThrow('jwt malformed');
    });

    it('should throw error for expired token', () => {
      const token = 'expired-token';
      
      mockedJwt.verify.mockImplementation(() => {
        throw new Error('jwt expired');
      });
      
      expect(() => verifyUser(token)).toThrow('jwt expired');
    });
  });
});
