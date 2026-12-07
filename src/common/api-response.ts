// The format of every response. Errors are formatted by ApiExceptionFilter
export interface ApiResponse<T> {
  success: true;
  message: string;
  data: T;
  all_items?: number;
}

export const ok = <T>(data: T, message = ''): ApiResponse<T> => ({
  success: true,
  message,
  data,
});

export const okList = <T>(items: T[]): ApiResponse<T[]> => ({
  ...ok(items),
  all_items: items.length,
});

// An expected refusal with a text for the user (the login is taken, the limit is used up).
// It is sent as 200 { success: false }: the front end shows the message in the form
export class BusinessError extends Error {}
