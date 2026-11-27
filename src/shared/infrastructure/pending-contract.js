/** Explicit boundary for an Angular/Java operation not implemented in the C# API. */
export class PendingContractError extends Error {
    constructor(operation) { super('integration.pending'); this.name = 'PendingContractError'; this.operation = operation; }
}
export function pendingContract(operation) { return Promise.reject(new PendingContractError(operation)); }
