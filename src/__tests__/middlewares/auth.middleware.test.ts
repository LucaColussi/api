import { Request, Response, NextFunction } from 'express';
import { tryAuth, auth } from '../../middlewares/auth.middleware';
import { UserRole } from '../../dtos/user.dto';
import { HttpStatusCode } from '../../utils/httpStatusCode';
import * as jwtUtil from '../../utils/jwt.util';

// Mock jwt utility
jest.mock('../../utils/jwt.util');

const mockedJwtUtil = jwtUtil as jest.Mocked<typeof jwtUtil>;

describe('auth.middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockRequest = {
      header: jest.fn(),
    };
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    mockNext = jest.fn();
    jest.clearAllMocks();
  });

  describe('tryAuth', () => {
    it('should set user on request when valid token is provided', () => {
      const mockUser = { id: 1, email: 'test@example.com', role: UserRole.user };
      (mockRequest.header as jest.Mock).mockReturnValue('Bearer valid-token');
      mockedJwtUtil.verifyUser.mockReturnValue(mockUser as any);

      tryAuth(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockRequest.user).toEqual(mockUser);
      expect(mockNext).toHaveBeenCalled();
    });

    it('should call next without setting user when no token is provided', () => {
      (mockRequest.header as jest.Mock).mockReturnValue(undefined);

      tryAuth(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockRequest.user).toBeUndefined();
      expect(mockNext).toHaveBeenCalled();
    });

    it('should call next without setting user when token verification fails', () => {
      (mockRequest.header as jest.Mock).mockReturnValue('Bearer invalid-token');
      mockedJwtUtil.verifyUser.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      tryAuth(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockRequest.user).toBeUndefined();
      expect(mockNext).toHaveBeenCalled();
    });

    it('should extract token correctly from Bearer format', () => {
      const mockUser = { id: 1, email: 'test@example.com', role: UserRole.user };
      (mockRequest.header as jest.Mock).mockReturnValue('Bearer my-token-123');
      mockedJwtUtil.verifyUser.mockReturnValue(mockUser as any);

      tryAuth(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockedJwtUtil.verifyUser).toHaveBeenCalledWith('my-token-123');
    });
  });

  describe('auth (authenticate)', () => {
    it('should return 401 when no Authorization header is present', () => {
      (mockRequest.header as jest.Mock).mockReturnValue(undefined);

      const middleware = auth();
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatusCode.Unauthorized);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: 'authorization required' });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should return 401 when token is invalid (user not set)', () => {
      (mockRequest.header as jest.Mock).mockReturnValue('Bearer invalid-token');
      mockRequest.user = undefined;

      const middleware = auth();
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatusCode.Unauthorized);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: 'invalid or expired token' });
    });

    it('should call next when valid token and user is set', () => {
      (mockRequest.header as jest.Mock).mockReturnValue('Bearer valid-token');
      mockRequest.user = { id: 1, email: 'test@example.com', role: UserRole.user };

      const middleware = auth();
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });
  });

  describe('auth (authorize with roles)', () => {
    it('should return 401 when no Authorization header for role-protected route', () => {
      (mockRequest.header as jest.Mock).mockReturnValue(undefined);

      const middleware = auth([UserRole.admin]);
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatusCode.Unauthorized);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: 'authorization required' });
    });

    it('should return 403 when user role is not in allowed roles', () => {
      (mockRequest.header as jest.Mock).mockReturnValue('Bearer valid-token');
      mockRequest.user = { id: 1, email: 'test@example.com', role: UserRole.user };

      const middleware = auth([UserRole.admin]);
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatusCode.Forbidden);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: 'forbidden' });
    });

    it('should call next when user has an allowed role', () => {
      (mockRequest.header as jest.Mock).mockReturnValue('Bearer valid-token');
      mockRequest.user = { id: 1, email: 'test@example.com', role: UserRole.admin };

      const middleware = auth([UserRole.admin]);
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    it('should allow access when user role is one of multiple allowed roles', () => {
      (mockRequest.header as jest.Mock).mockReturnValue('Bearer valid-token');
      mockRequest.user = { id: 1, email: 'test@example.com', role: UserRole.partner };

      const middleware = auth([UserRole.admin, UserRole.partner]);
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    it('should deny access when user role is not in any of the allowed roles', () => {
      (mockRequest.header as jest.Mock).mockReturnValue('Bearer valid-token');
      mockRequest.user = { id: 1, email: 'test@example.com', role: UserRole.user };

      const middleware = auth([UserRole.admin, UserRole.partner]);
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatusCode.Forbidden);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: 'forbidden' });
    });
  });
});
