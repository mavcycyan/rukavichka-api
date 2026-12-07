// nodenest:off numbers and booleans in DTOs, needed by the first DTO with them
// import { Transform } from 'class-transformer';
//
// // multipart/form-data sends everything as strings. @Type(() => Boolean) would turn 'false' into true.
// export const ToBoolean = () =>
//   Transform(({ value }) =>
//     value === 'true' || value === '1'
//       ? true
//       : value === 'false' || value === '0'
//         ? false
//         : value,
//   );
//
// // Wrong text stays as is, so the validator reports it. An empty string is not 0.
// export const ToNumber = () =>
//   Transform(({ value }) =>
//     typeof value === 'string' &&
//     value.trim() !== '' &&
//     !Number.isNaN(Number(value))
//       ? Number(value)
//       : value,
//   );
