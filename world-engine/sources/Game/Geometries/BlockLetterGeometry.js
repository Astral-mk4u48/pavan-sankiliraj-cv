import * as THREE from 'three/webgpu'

/**
 * Procedural beveled 3D block letter geometry for knockable spawn lettering.
 * Avoids external typeface JSON fetches and guarantees proper normals + UVs.
 */
function rectPath(x0, y0, x1, y1, clockwise = false)
{
    const path = clockwise ? new THREE.Path() : new THREE.Shape()
    path.moveTo(x0, y0)
    path.lineTo(clockwise ? x0 : x1, clockwise ? y1 : y0)
    path.lineTo(x1, y1)
    path.lineTo(clockwise ? x1 : x0, clockwise ? y0 : y1)
    path.closePath()
    return path
}

function createPolygonShape(points, holes = [])
{
    const shape = new THREE.Shape()
    shape.moveTo(points[0][0], points[0][1])
    for(let i = 1; i < points.length; i++)
        shape.lineTo(points[i][0], points[i][1])
    shape.closePath()

    for(const holePts of holes)
    {
        const hole = new THREE.Path()
        hole.moveTo(holePts[0][0], holePts[0][1])
        for(let i = 1; i < holePts.length; i++)
            hole.lineTo(holePts[i][0], holePts[i][1])
        hole.closePath()
        shape.holes.push(hole)
    }

    return shape
}

const LETTER_DEFS = {
    A: {
        width: 0.92,
        build: () => createPolygonShape(
            [ [0.0, 0.0], [0.22, 0.0], [0.3, 0.24], [0.62, 0.24], [0.7, 0.0], [0.92, 0.0], [0.58, 1.0], [0.34, 1.0] ],
            [ [ [0.36, 0.44], [0.46, 0.76], [0.56, 0.44] ] ]
        )
    },
    I: {
        width: 0.34,
        build: () => [ rectPath(0.0, 0.0, 0.34, 1.0) ]
    },
    J: {
        width: 0.72,
        build: () => createPolygonShape(
            [ [0.0, 0.0], [0.72, 0.0], [0.72, 1.0], [0.48, 1.0], [0.48, 0.24], [0.22, 0.24], [0.22, 0.4], [0.0, 0.4] ]
        )
    },
    K: {
        width: 0.84,
        build: () => createPolygonShape(
            [ [0.0, 0.0], [0.24, 0.0], [0.24, 0.42], [0.58, 0.0], [0.84, 0.0], [0.44, 0.5], [0.82, 1.0], [0.56, 1.0], [0.24, 0.58], [0.24, 1.0], [0.0, 1.0] ]
        )
    },
    L: {
        width: 0.72,
        build: () => createPolygonShape(
            [ [0.0, 0.0], [0.72, 0.0], [0.72, 0.24], [0.24, 0.24], [0.24, 1.0], [0.0, 1.0] ]
        )
    },
    N: {
        width: 0.84,
        build: () => createPolygonShape(
            [ [0.0, 0.0], [0.23, 0.0], [0.23, 0.62], [0.61, 0.0], [0.84, 0.0], [0.84, 1.0], [0.61, 1.0], [0.61, 0.38], [0.23, 1.0], [0.0, 1.0] ]
        )
    },
    P: {
        width: 0.78,
        build: () => createPolygonShape(
            [ [0.0, 0.0], [0.24, 0.0], [0.24, 0.38], [0.78, 0.38], [0.78, 1.0], [0.0, 1.0] ],
            [ [ [0.24, 0.58], [0.24, 0.78], [0.54, 0.78], [0.54, 0.58] ] ]
        )
    },
    R: {
        width: 0.82,
        build: () => createPolygonShape(
            [ [0.0, 0.0], [0.24, 0.0], [0.24, 0.38], [0.36, 0.38], [0.58, 0.0], [0.84, 0.0], [0.58, 0.42], [0.78, 0.46], [0.78, 1.0], [0.0, 1.0] ],
            [ [ [0.24, 0.58], [0.24, 0.78], [0.54, 0.78], [0.54, 0.58] ] ]
        )
    },
    S: {
        width: 0.78,
        build: () => createPolygonShape(
            [
                [0.0, 0.0], [0.78, 0.0], [0.78, 0.6], [0.24, 0.6],
                [0.24, 0.78], [0.78, 0.78], [0.78, 1.0], [0.0, 1.0],
                [0.0, 0.4], [0.54, 0.4], [0.54, 0.22], [0.0, 0.22]
            ]
        )
    },
    V: {
        width: 0.9,
        build: () => createPolygonShape(
            [ [0.33, 0.0], [0.57, 0.0], [0.9, 1.0], [0.66, 1.0], [0.45, 0.32], [0.24, 1.0], [0.0, 1.0] ]
        )
    },
}

export function getBlockLetterMetrics(char, height = 1.55)
{
    const def = LETTER_DEFS[char.toUpperCase()] ?? LETTER_DEFS.I
    return {
        width: def.width * height,
        height,
    }
}

export function createBlockLetterGeometry(char, height = 1.55, depth = 0.44)
{
    const def = LETTER_DEFS[char.toUpperCase()] ?? LETTER_DEFS.I
    const shapeOrArray = def.build()
    const shapes = Array.isArray(shapeOrArray) ? shapeOrArray : [ shapeOrArray ]

    const geometry = new THREE.ExtrudeGeometry(shapes, {
        depth: depth / height,
        bevelEnabled: true,
        bevelThickness: 0.035,
        bevelSize: 0.025,
        bevelSegments: 2,
        curveSegments: 4,
    })

    geometry.scale(height, height, height)
    geometry.center()
    geometry.computeVertexNormals()
    return geometry
}
