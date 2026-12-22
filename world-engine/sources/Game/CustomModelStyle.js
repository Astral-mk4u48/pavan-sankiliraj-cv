import * as THREE from 'three/webgpu'
import { color } from 'three/tsl'
import { MeshDefaultMaterial } from './Materials/MeshDefaultMaterial.js'

/**
 * Clone a CC0 low-poly GLB scene, re-tint its materials to our Obsidian / Slate / Crimson / Rose Dusk
 * MeshDefaultMaterial palette, normalize scale, and align bottom pivot flush at y = 0.
 */
export function cloneStyledModel(gltfScene, options = {})
{
    if(!gltfScene)
        return null

    const {
        primaryColor = '#2A3142',
        accentColor = '#C93B4B',
        targetWidth = null,
        targetHeight = null,
        targetDepth = null,
        uniformScale = null,
        castShadow = true,
        receiveShadow = true,
    } = options

    const root = new THREE.Group()
    const clone = gltfScene.clone(true)

    const primaryMat = new MeshDefaultMaterial({
        colorNode: color(primaryColor),
        hasCoreShadows: true,
        hasDropShadows: true,
        hasLightBounce: true,
        hasFog: true,
        hasWater: false,
    })

    const accentMat = new MeshDefaultMaterial({
        colorNode: color(accentColor),
        hasCoreShadows: true,
        hasDropShadows: true,
        hasLightBounce: true,
        hasFog: true,
        hasWater: false,
    })

    // Measure individual meshes so smaller trim pieces receive the accent material
    const meshes = []
    clone.traverse((child) =>
    {
        if(child.isMesh)
        {
            child.visible = true
            child.castShadow = castShadow
            child.receiveShadow = receiveShadow
            meshes.push(child)
        }
    })

    let maxVolume = 0
    for(const mesh of meshes)
    {
        mesh.geometry?.computeBoundingBox()
        const b = mesh.geometry?.boundingBox
        if(!b) continue
        const s = new THREE.Vector3()
        b.getSize(s)
        const vol = s.x * s.y * s.z
        if(vol > maxVolume) maxVolume = vol
    }

    for(let i = 0; i < meshes.length; i++)
    {
        const mesh = meshes[i]
        const nameLower = (mesh.name || '').toLowerCase()
        const isNamedAccent = /trim|accent|roof|flag|light|detail|stripe|glass|ring|eye/.test(nameLower)
        const b = mesh.geometry?.boundingBox
        let isSmallPart = false
        if(b && maxVolume > 0 && meshes.length > 1)
        {
            const s = new THREE.Vector3()
            b.getSize(s)
            isSmallPart = (s.x * s.y * s.z) < maxVolume * 0.25
        }
        mesh.material = (isNamedAccent || isSmallPart || (i > 0 && meshes.length === 2)) ? accentMat : primaryMat
    }

    root.add(clone)
    root.updateMatrixWorld(true)

    // Normalize bounding box size
    const box = new THREE.Box3().setFromObject(clone)
    const size = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(center)

    let sx = 1
    let sy = 1
    let sz = 1

    if(uniformScale !== null)
    {
        sx = uniformScale
        sy = uniformScale
        sz = uniformScale
    }
    else if(targetWidth !== null && targetHeight !== null && targetDepth !== null)
    {
        sx = size.x > 0.001 ? targetWidth / size.x : 1
        sy = size.y > 0.001 ? targetHeight / size.y : 1
        sz = size.z > 0.001 ? targetDepth / size.z : 1
    }
    else if(targetHeight !== null && size.y > 0.001)
    {
        const s = targetHeight / size.y
        sx = s; sy = s; sz = s
    }
    else if(targetWidth !== null && size.x > 0.001)
    {
        const s = targetWidth / size.x
        sx = s; sy = s; sz = s
    }
    else if(targetDepth !== null && size.z > 0.001)
    {
        const s = targetDepth / size.z
        sx = s; sy = s; sz = s
    }

    clone.scale.multiply(new THREE.Vector3(sx, sy, sz))
    root.updateMatrixWorld(true)

    const scaledBox = new THREE.Box3().setFromObject(clone)
    const scaledCenter = new THREE.Vector3()
    scaledBox.getCenter(scaledCenter)
    clone.position.x -= scaledCenter.x
    clone.position.z -= scaledCenter.z
    clone.position.y -= scaledBox.min.y

    return root
}
