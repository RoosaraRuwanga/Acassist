package com.acassist.service;

// custom exception class for LMS client errors
public final class LMSExceptions {
    private LMSExceptions() {
    }

    public static class BadRequestException extends RuntimeException {
        public BadRequestException(String message) {
            super(message);
        }
    }

    public static class NotLoggedInException extends RuntimeException {
        public NotLoggedInException() {
            super("You are not logged in.");
        }
    }

    public static class LMSException extends RuntimeException {
        public LMSException(String message) {
            super(message);
        }

        public LMSException(String message, Throwable cause) {
            super(message, cause);
        }
    }

    public static class LMSUnavailableException extends LMSException {
        public LMSUnavailableException(String message, Throwable cause) {
            super(message, cause);
        }
    }

}