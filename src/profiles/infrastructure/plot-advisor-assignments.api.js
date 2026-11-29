import {pendingContract} from '../../shared/infrastructure/pending-contract.js';
import {BaseApi} from "../../shared/infrastructure/base-api.js";
import {resourcesFromResponse} from "../../shared/infrastructure/base-assembler.js";

const plotAdvisorAssignmentsEndpointPath = import.meta.env.VITE_PLOT_ADVISOR_ASSIGNMENTS_ENDPOINT_PATH || '/agronomist-assignments';

/** @typedef {import('../domain/model/entities/plot-advisor-assignment.js').PlotAdvisorAssignment} PlotAdvisorAssignment */

/**
 * HTTP contract for plot responsibility, independent of cooperative subscriptions.
 *
 * @class PlotAdvisorAssignmentsApi
 * @extends BaseApi
 */
export class PlotAdvisorAssignmentsApi extends BaseApi {
    /**
     * Loads responsibility records linked to a producer account.
     * @param {number} userId - Producer.
     * @returns {Promise<PlotAdvisorAssignment[]>} Assignments.
     */
    getByProducer(userId) {
        return this.http.get(plotAdvisorAssignmentsEndpointPath, { params: { producerUserId: userId } })
            .then(response => resourcesFromResponse(response, 'assignments'));
    }

    /**
     * Loads active assignments for the authenticated agronomist.
     */
    getMine(agronomistUserId) {
        return this.http.get(plotAdvisorAssignmentsEndpointPath, {params: {agronomistUserId}})
            .then(response => resourcesFromResponse(response, 'assignments'));
    }

    getActiveByPlot(plotId) {
        return this.http.get(plotAdvisorAssignmentsEndpointPath, {params: {plotId}})
            .then(response => resourcesFromResponse(response, 'assignments').find(item => item.active) ?? null);
    }

    /**
     * Reads current responsibility before a write; duplicate records require repair.
     * @param {number} plotId - Plot.
     * @returns {Promise<PlotAdvisorAssignment|null>} Current assignment, or `null`.
     */
    getByPlot(plotId) {
        return this.getActiveByPlot(plotId).then(item => item && ({...item,
            advisorUserId: item.agronomistUserId, status: item.active ? 'ACTIVE' : 'INACTIVE'}));
    }

    /**
     * Saves a single current assignment; history travels in the same JSON resource.
     * @param {PlotAdvisorAssignment} record - Assignment.
     * @param {boolean} existing - `true` to update an existing record.
     * @returns {Promise<PlotAdvisorAssignment>} Saved assignment.
     */
    save(record, existing) {
        if (!record.cooperativeId || !record.advisorUserId || record.status === 'INACTIVE')
            return pendingContract('independent-advisor-or-release');
        const request = existing
            ? this.http.post(`/agronomist-assignments/${record.id}/reassignments`, {agronomistUserId: record.advisorUserId})
            : this.http.post('/agronomist-assignments', {cooperativeId: record.cooperativeId,
                plotId: record.plotId, agronomistUserId: record.advisorUserId});
        return request.then(({data}) => ({...data, producerUserId: record.producerUserId,
            advisorUserId: data.agronomistUserId, status: data.active ? 'ACTIVE' : 'INACTIVE'}));
    }
}
