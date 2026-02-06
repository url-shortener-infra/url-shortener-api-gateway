const { correlationIdMiddleware, CORRELATION_ID_HEADER } = require('../../../src/middlewares/correlationId');

describe('correlationIdMiddleware', () => {
  let mockReq;
  let mockRes;
  let nextFn;

  beforeEach(() => {
    mockReq = {
      headers: {}
    };

    mockRes = {
      setHeader: jest.fn()
    };

    nextFn = jest.fn();
  });

  it('should generate a new correlation ID when it does not exist in header', () => {
    correlationIdMiddleware(mockReq, mockRes, nextFn);

    expect(mockReq.correlationId).toBeDefined();
    expect(mockReq.correlationId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );
    expect(nextFn).toHaveBeenCalled();
  });

  it('should use existing correlation ID from header', () => {
    const existingId = '550e8400-e29b-41d4-a716-446655440000';
    mockReq.headers[CORRELATION_ID_HEADER] = existingId;

    correlationIdMiddleware(mockReq, mockRes, nextFn);

    expect(mockReq.correlationId).toBe(existingId);
    expect(nextFn).toHaveBeenCalled();
  });

  it('should add correlation ID to response header', () => {
    correlationIdMiddleware(mockReq, mockRes, nextFn);

    expect(mockRes.setHeader).toHaveBeenCalledWith(
      CORRELATION_ID_HEADER,
      mockReq.correlationId
    );
  });

  it('should generate unique IDs for different requests', () => {
    const ids = new Set();

    for (let i = 0; i < 100; i++) {
      const req = { headers: {} };
      const res = { setHeader: jest.fn() };

      correlationIdMiddleware(req, res, nextFn);
      ids.add(req.correlationId);
    }

    expect(ids.size).toBe(100);
  });

  it('CORRELATION_ID_HEADER should be x-correlation-id', () => {
    expect(CORRELATION_ID_HEADER).toBe('x-correlation-id');
  });
});
