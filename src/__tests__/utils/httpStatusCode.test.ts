import { HttpStatusCode } from '../../utils/httpStatusCode';

describe('HttpStatusCode', () => {
  describe('Success Codes', () => {
    it('should have OK as 200', () => {
      expect(HttpStatusCode.OK).toBe(200);
    });

    it('should have Created as 201', () => {
      expect(HttpStatusCode.Created).toBe(201);
    });

    it('should have Accepted as 202', () => {
      expect(HttpStatusCode.Accepted).toBe(202);
    });
  });

  describe('Client Error Codes', () => {
    it('should have BadRequest as 400', () => {
      expect(HttpStatusCode.BadRequest).toBe(400);
    });

    it('should have Unauthorized as 401', () => {
      expect(HttpStatusCode.Unauthorized).toBe(401);
    });

    it('should have PaymentRequired as 402', () => {
      expect(HttpStatusCode.PaymentRequired).toBe(402);
    });

    it('should have Forbidden as 403', () => {
      expect(HttpStatusCode.Forbidden).toBe(403);
    });

    it('should have NotFound as 404', () => {
      expect(HttpStatusCode.NotFound).toBe(404);
    });

    it('should have Conflict as 409', () => {
      expect(HttpStatusCode.Conflict).toBe(409);
    });
  });

  describe('Server Error Codes', () => {
    it('should have InternalServerError as 500', () => {
      expect(HttpStatusCode.InternalServerError).toBe(500);
    });
  });
});
