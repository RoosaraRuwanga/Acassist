package com.acassist.service;

// custom exception class for LMS client errors, seperated just in case
public class LMSException extends RuntimeException {
    public LMSException(String message) {
        super(message);
    }

    public LMSException(String message, Throwable cause) {
        super(message, cause);
    }
}
