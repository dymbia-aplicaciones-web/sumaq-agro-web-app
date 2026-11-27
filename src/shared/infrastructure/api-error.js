/** Converts HTTP Problem Details into a displayable error without losing field errors. */
export function apiError(error, fallback = 'Unable to complete the request.') {
    const data = error?.response?.data;
    const fields = data?.errors && typeof data.errors === 'object'
        ? Object.values(data.errors).flat().filter(value => typeof value === 'string') : [];
    return {status: error?.response?.status ?? null, code: data?.code ?? null,
        message: fields[0] || data?.detail || data?.title || fallback, fields};
}
