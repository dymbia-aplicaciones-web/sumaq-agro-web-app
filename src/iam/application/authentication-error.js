/** Distinguishes gateway connectivity from invalid credentials and rejected input. */
export function authenticationErrorKey(cause, mode) {
    const status = cause?.response?.status;
    const recovery = ['forgot', 'reset'].includes(mode);
    if ([502, 503, 504].includes(status)) return 'iam.errors.SERVICE_UNAVAILABLE';
    if (recovery) {
        if (status === 429) return 'iam.recovery.errors.RATE_LIMITED';
        if (mode === 'reset' && [400, 404, 410].includes(status)) return 'iam.recovery.errors.INVALID_LINK';
        if ([400, 422].includes(status)) return 'iam.recovery.errors.REQUEST_REJECTED';
        return 'iam.recovery.errors.' + (cause?.request && !status ? 'CONNECTION_ERROR' : 'UNEXPECTED_ERROR');
    }
    if (mode === 'signIn' && [400, 401].includes(status)) return 'iam.errors.INVALID_CREDENTIALS';
    if (mode === 'signUp' && status === 409) return 'iam.errors.REGISTRATION_CONFLICT';
    if (mode === 'signUp' && [400, 422].includes(status)) return 'iam.errors.REQUEST_REJECTED';
    if (status === 403) return 'iam.errors.ACCESS_DENIED';
    return 'iam.errors.' + (cause?.request && !status ? 'CONNECTION_ERROR' : 'UNEXPECTED_ERROR');
}
