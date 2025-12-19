import { HttpException, HttpStatus } from '@nestjs/common';

export class NotFoundException extends HttpException {
  constructor(resource: string, identifier?: string | number) {
    super(
      {
        statusCode: HttpStatus.NOT_FOUND,
        message: `${resource}${identifier ? ` with ID ${identifier}` : ''} not found`,
        resource,
        identifier,
      },
      HttpStatus.NOT_FOUND,
    );
  }
}
