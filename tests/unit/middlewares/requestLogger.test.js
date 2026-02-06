const requestLogger = require("../../../src/middlewares/requestLogger");

describe("requestLogger", () => {
  let mockReq;
  let mockRes;
  let nextFn;
  let consoleLogSpy;

  beforeEach(() => {
    mockReq = {
      method: "GET",
      originalUrl: "/v1/test",
      correlationId: "test-correlation-id",
    };

    const listeners = {};
    mockRes = {
      statusCode: 200,
      on: jest.fn((event, callback) => {
        listeners[event] = callback;
      }),
      emit: (event) => {
        if (listeners[event]) listeners[event]();
      },
    };

    nextFn = jest.fn();
    consoleLogSpy = jest.spyOn(console, "log").mockImplementation();
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
  });

  it("should call next()", () => {
    requestLogger(mockReq, mockRes, nextFn);

    expect(nextFn).toHaveBeenCalled();
  });

  it("should log incoming request with correlation ID", () => {
    requestLogger(mockReq, mockRes, nextFn);

    expect(consoleLogSpy).toHaveBeenCalledWith(
      expect.stringContaining("[test-correlation-id]"),
    );
    expect(consoleLogSpy).toHaveBeenCalledWith(
      expect.stringContaining("GET /v1/test"),
    );
  });

  it("should log response with status and duration when finish is emitted", () => {
    jest.useFakeTimers();

    requestLogger(mockReq, mockRes, nextFn);

    jest.advanceTimersByTime(50);

    mockRes.emit("finish");

    expect(consoleLogSpy).toHaveBeenCalledWith(expect.stringContaining("200"));
    expect(consoleLogSpy).toHaveBeenCalledWith(expect.stringContaining("ms"));

    jest.useRealTimers();
  });

  it("should use N/A when correlationId is not present", () => {
    delete mockReq.correlationId;

    requestLogger(mockReq, mockRes, nextFn);

    expect(consoleLogSpy).toHaveBeenCalledWith(
      expect.stringContaining("[N/A]"),
    );
  });

  it("should register listener for finish event", () => {
    requestLogger(mockReq, mockRes, nextFn);

    expect(mockRes.on).toHaveBeenCalledWith("finish", expect.any(Function));
  });
});
