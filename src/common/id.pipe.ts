// nodenest:off id from the URL, needed by the first route with :id
// import {
//   BadRequestException,
//   Injectable,
//   type PipeTransform,
// } from '@nestjs/common';
//
// const MAX_INT = 2147483647;
//
// // ParseIntPipe lets through numbers that an INTEGER column can't hold, and the query fails with 500
// @Injectable()
// export class IdPipe implements PipeTransform<string, number> {
//   transform(value: string): number {
//     const id = Number(value);
//     if (!/^\d+$/.test(value) || id < 1 || id > MAX_INT) {
//       throw new BadRequestException('Id must be a positive integer');
//     }
//     return id;
//   }
// }
