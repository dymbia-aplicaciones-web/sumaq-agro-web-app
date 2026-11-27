/**
 * Workspace roles returned by IAM.
 * @readonly
 * @enum {string}
 */
export const UserRole = Object.freeze({
    FARMER: 'FARMER',
    COOPERATIVE_DIRECTOR: 'COOPERATIVE_DIRECTOR',
    AGRONOMIST: 'AGRONOMIST'
});

/**
 * User entity within the IAM bounded context.
 * Lightweight user descriptor. Authenticated sessions use AuthenticatedUser.
 *
 * @class User
 */
export class User {
    /**
     * @param {Object} params - Entity attributes.
     * @param {?number} [params.id=null] - User identifier.
     * @param {string} [params.displayName=''] - Name shown in the shell.
     * @param {string} [params.experience=UserRole.FARMER] - User segment.
     * @param {string} [params.initialRoute='/'] - Page opened after choosing the user.
     */
    constructor({ id = null, displayName = '', experience = UserRole.FARMER, initialRoute = '/' }) {
        this.id = id;
        this.displayName = displayName;
        this.experience = experience;
        this.initialRoute = initialRoute;
    }

    /**
     * @param {...string} roles - Allowed roles.
     * @returns {boolean} `true` when the user has one of the roles.
     */
    hasRole(...roles) {
        return roles.includes(this.experience);
    }
}
