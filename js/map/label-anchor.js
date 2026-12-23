/* ============================================================
   PONTO DE RÓTULO

   Calcula, a partir da geometria GeoJSON, um ponto [lat, lng]
   para posicionar o rótulo de uma feição. Não depende do Leaflet.

   labelParts devolve um ponto por parte de um MultiPolygon, para
   que cada gleba de uma fazenda ou talhão tenha o seu rótulo.

   Polígonos: o centroide pode cair fora de formas côncavas
   (comuns em talhões). Por isso traça-se uma linha horizontal na
   latitude do centroide, cruza-se com as bordas e usa-se o meio
   do trecho interno mais largo — um ponto garantidamente dentro
   do anel externo.
   ============================================================ */

/* Área com sinal e centroide de um anel [[lng, lat], ...]. */
const ringStats = (ring) => {
    let area = 0;
    let cx = 0;
    let cy = 0;

    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [x0, y0] = ring[j];
        const [x1, y1] = ring[i];
        const cross = x0 * y1 - x1 * y0;

        area += cross;
        cx += (x0 + x1) * cross;
        cy += (y0 + y1) * cross;
    }

    area /= 2;

    if (area === 0) {
        const [x, y] = ring[0];

        return { area: 0, x, y };
    }

    return { area: Math.abs(area), x: cx / (6 * area), y: cy / (6 * area) };
};

/*
   Meio do trecho interno mais largo na latitude y. Considera todos os
   anéis do polígono (externo e buracos): pela regra par-ímpar, os
   trechos entre cruzamentos alternados ficam dentro da área útil.
*/
const interiorPoint = (rings, x, y) => {
    const crossings = [];

    rings.forEach((ring) => {
        for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
            const [x0, y0] = ring[j];
            const [x1, y1] = ring[i];

            if ((y0 > y) !== (y1 > y)) {
                crossings.push(x0 + ((y - y0) / (y1 - y0)) * (x1 - x0));
            }
        }
    });

    crossings.sort((a, b) => a - b);

    let best = null;

    for (let i = 0; i + 1 < crossings.length; i += 2) {
        const width = crossings[i + 1] - crossings[i];

        if (!best || width > best.width) {
            best = { width, x: (crossings[i] + crossings[i + 1]) / 2 };
        }
    }

    return best ? [y, best.x] : [y, x];
};

/* Ponto de rótulo e área de cada parte de um Polygon/MultiPolygon, da maior para a menor. */
const polygonParts = (polygons) => polygons
    .filter((polygon) => polygon[0] && polygon[0].length >= 3)
    .map((polygon) => ({ polygon, stats: ringStats(polygon[0]) }))
    .sort((a, b) => b.stats.area - a.stats.area)
    .map(({ polygon, stats }) => ({ point: interiorPoint(polygon, stats.x, stats.y), area: stats.area }));

const polygonAnchors = (polygons) => polygonParts(polygons).map((part) => part.point);

/*
   Todos os pontos de rótulo da feição, com a área da parte (em graus²,
   só para comparar tamanhos): um por parte de um MultiPolygon (fazenda
   dividida em glebas), o primeiro sendo o da maior parte. Demais
   geometrias: um só ponto, com área 0.
*/
export function labelParts(geometry) {
    if (!geometry) {
        return [];
    }

    if ((geometry.type === "MultiPolygon" || geometry.type === "Polygon") && geometry.coordinates) {
        return polygonParts(geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates);
    }

    if (geometry.type === "GeometryCollection") {
        return (geometry.geometries || []).flatMap(labelParts);
    }

    const single = labelAnchor(geometry);

    return single ? [{ point: single, area: 0 }] : [];
}

export function labelAnchor(geometry) {
    if (!geometry) {
        return null;
    }

    const { type, coordinates } = geometry;

    if (type !== "GeometryCollection" && !coordinates) {
        return null;
    }

    switch (type) {
        case "Point":
            return [coordinates[1], coordinates[0]];

        case "MultiPoint":
            return coordinates.length ? [coordinates[0][1], coordinates[0][0]] : null;

        case "LineString": {
            const middle = coordinates[Math.floor(coordinates.length / 2)];

            return middle ? [middle[1], middle[0]] : null;
        }

        case "MultiLineString": {
            const longest = coordinates.reduce((a, b) => (b.length > a.length ? b : a), []);
            const middle = longest[Math.floor(longest.length / 2)];

            return middle ? [middle[1], middle[0]] : null;
        }

        case "Polygon":
        case "MultiPolygon": {
            const anchors = polygonAnchors(type === "Polygon" ? [coordinates] : coordinates);

            return anchors[0] || null;
        }

        case "GeometryCollection": {
            const first = (geometry.geometries || []).map(labelAnchor).find(Boolean);

            return first || null;
        }

        default:
            return null;
    }
}
