import { HttpException, HttpStatus } from '@nestjs/common';

export class BadRequestException extends HttpException {
  constructor(message: string, errors?: Record<string, any>) {
    super(
      {
        statusCode: HttpStatus.BAD_REQUEST,
        message,
        errors,
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}
