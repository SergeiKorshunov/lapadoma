/** Превращает ошибку API в сериализуемый payload для rejectWithValue. */
export function toRejectedPayload(error, fallbackMessage) {
  return {
    message: error?.message || fallbackMessage,
    field: error?.field ?? null,
    status: error?.status ?? 0,
  };
}

/** Достаёт текст ошибки из rejected-экшена createAsyncThunk. */
export function getErrorMessage(action, fallbackMessage) {
  const payload = action?.payload;
  if (typeof payload === 'string' && payload) return payload;
  if (payload?.message) return payload.message;
  if (action?.error?.message) return action.error.message;
  return fallbackMessage;
}
