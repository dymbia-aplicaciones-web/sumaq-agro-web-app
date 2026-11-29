import {defineStore} from 'pinia';
import {ref, shallowRef} from 'vue';
import {CropHealthApi, satelliteImageryAvailable} from '../infrastructure/crop-api.js';

const api = new CropHealthApi();

export default defineStore('satellite-imagery', () => {
    const metadata = shallowRef(null);
    const error = ref(false);
    let request;

    function reset() {
        request?.abort();
        request = undefined;
        metadata.value = null;
        error.value = false;
    }

    async function load(plotId, observationId) {
        reset();
        if (!satelliteImageryAvailable) return;
        const current = new AbortController();
        request = current;
        try {
            const result = await api.getSatelliteImagery(plotId, observationId, current.signal);
            if (current.signal.aborted) return;
            if (result.plotId !== plotId || result.observationId !== observationId || !Array.isArray(result.availableIndices)) {
                throw new Error('Invalid satellite imagery metadata');
            }
            metadata.value = result;
        } catch {
            if (!current.signal.aborted) error.value = true;
        }
    }

    async function tile(index, {z, x, y}, signal) {
        const current = request;
        const selection = metadata.value;
        if (!current || !selection?.availableIndices.includes(index)) return;
        try {
            const data = await api.getSatelliteTile(selection.plotId, selection.observationId, index, z, x, y, signal);
            if (request === current && !current.signal.aborted && !signal.aborted) return data;
        } catch (cause) {
            if (cause.response?.status === 404) return;
            if (request === current && !current.signal.aborted && !signal.aborted) {
                error.value = true;
                throw cause;
            }
        }
    }

    return { enabled: satelliteImageryAvailable, metadata, error, load, tile, reset };
});
