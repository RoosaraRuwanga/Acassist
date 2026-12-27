package com.acassist.controller;

import com.acassist.model.ErrorResponse;
import com.acassist.service.LMSExceptions.BadRequestException;
import com.acassist.service.LMSExceptions.LMSException;
import com.acassist.service.LMSExceptions.LMSUnavailableException;
import com.acassist.service.LMSExceptions.NotLoggedInException;
import com.acassist.service.LlmException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/** Turns exceptions into the { "error", "message" } JSON described in docs/api-contract.md. */
@RestControllerAdvice
public class ApiExceptionHandler {

    @ExceptionHandler(BadRequestException.class)
    public ResponseEntity<ErrorResponse> badRequest(BadRequestException e) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(new ErrorResponse("BAD_REQUEST", e.getMessage()));
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ErrorResponse> unreadableBody(HttpMessageNotReadableException e) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(new ErrorResponse("BAD_REQUEST", "The request body is missing or not valid."));
    }

    @ExceptionHandler(NotLoggedInException.class)
    public ResponseEntity<ErrorResponse> notLoggedIn(NotLoggedInException e) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new ErrorResponse("NOT_LOGGED_IN", e.getMessage()));
    }

    @ExceptionHandler(LMSUnavailableException.class)
    public ResponseEntity<ErrorResponse> lmsUnavailable(LMSUnavailableException e) {
        return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                .body(new ErrorResponse("LMS_UNAVAILABLE", "The LMS could not be reached. Try again later."));
    }

    @ExceptionHandler(LMSException.class)
    public ResponseEntity<ErrorResponse> lmsError(LMSException e) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new ErrorResponse("LMS_ERROR", e.getMessage()));
    }

    @ExceptionHandler(LlmException.class)
    public ResponseEntity<ErrorResponse> llmError(LlmException e) {
        return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                .body(new ErrorResponse("LLM_UNAVAILABLE", e.getMessage()));
    }
}