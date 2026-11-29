import L from 'leaflet';

export function createSatelliteIndexTileLayer(index, loadTile, bounds) {
    const layer = L.gridLayer({ opacity: 0.8, bounds, noWrap: true });
    const tiles = new Map();

    function release(tile) {
        const resource = tiles.get(tile);
        if (!resource) return;
        resource.controller.abort();
        if (resource.url) URL.revokeObjectURL(resource.url);
        tile.onload = null;
        tile.onerror = null;
        tiles.delete(tile);
    }

    layer.createTile = (coords, done) => {
        const tile = document.createElement('img');
        tile.alt = '';
        const controller = new AbortController();
        const resource = { controller, url: null };
        tiles.set(tile, resource);
        loadTile(index, coords, controller.signal).then(blob => {
            if (controller.signal.aborted) return;
            if (!blob) {
                tile.style.visibility = 'hidden';
                done(null, tile);
                return;
            }
            resource.url = URL.createObjectURL(blob);
            tile.onload = () => done(null, tile);
            tile.onerror = () => done(new Error('Satellite tile failed'), tile);
            tile.src = resource.url;
        }).catch(error => {
            if (!controller.signal.aborted) done(error, tile);
        });
        return tile;
    };

    layer.on('tileunload', event => release(event.tile));
    layer.on('remove', () => tiles.forEach((_, tile) => release(tile)));
    return layer;
}
