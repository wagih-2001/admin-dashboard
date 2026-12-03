import axios from 'axios';

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const responseData = error.response?.data;

    // Backend error message
    if (responseData?.message) {
      const message = responseData.message;

      if (Array.isArray(message)) {
        return message.join(', ');
      }

      if (typeof message === 'string') {
        return message;
      }
    }

    // Nested error response
    if (responseData?.data?.message) {
      return responseData.data.message;
    }

    // Network error
    if (!error.response) {
      return 'Unable to connect to the server. Please try again.';
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Something went wrong. Please try again.';
}
