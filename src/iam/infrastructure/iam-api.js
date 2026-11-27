import {BaseApi} from '../../shared/infrastructure/base-api.js';
import {AuthenticationAssembler} from './assemblers/authentication.assembler.js';

export class IamApi extends BaseApi {
    async signIn(command) {
        const payload = AuthenticationAssembler.signIn(command);
        const {data} = await this.http.post('/tokens', payload);
        return AuthenticationAssembler.session(data);
    }

    async signUp(command) {
        const payload = AuthenticationAssembler.signUp(command);
        return this.http.post('/users', payload);
    }

    async requestPasswordReset(email) {
        return this.http.post('/authentication/password-recovery/request', {email});
    }

    async resetPassword(token, newPassword) {
        return this.http.post('/authentication/password-recovery/reset', {token, newPassword});
    }
}
