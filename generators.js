/**
 * Tikitoki - Shape and Structure Generators
 */
import * as THREE from 'three';

// ============================================
// SHAPE GEOMETRIES
// ============================================

export function createGeometry(type, scale = 1) {
    const baseScale = 0.5 * scale;
    
    switch (type) {
        case 'sphere':
            return new THREE.SphereGeometry(baseScale, 32, 32);
        case 'cube':
            return new THREE.BoxGeometry(baseScale, baseScale, baseScale);
        case 'torus':
            return new THREE.TorusGeometry(baseScale * 0.7, baseScale * 0.3, 16, 48);
        case 'icosahedron':
            return new THREE.IcosahedronGeometry(baseScale, 0);
        case 'octahedron':
            return new THREE.OctahedronGeometry(baseScale, 0);
        case 'cone':
            return new THREE.ConeGeometry(baseScale * 0.7, baseScale * 1.4, 32);
        case 'cylinder':
            return new THREE.CylinderGeometry(baseScale * 0.5, baseScale * 0.5, baseScale * 1.2, 32);
        case 'torusKnot':
            return new THREE.TorusKnotGeometry(baseScale * 0.5, baseScale * 0.15, 100, 16);
        default:
            return new THREE.SphereGeometry(baseScale, 32, 32);
    }
}

// ============================================
// STRUCTURE GENERATORS
// ============================================

export function generatePositions(type, count, spacing = 2) {
    const positions = [];
    
    switch (type) {
        case 'single':
            positions.push({ x: 0, y: 0, z: 0 });
            break;
            
        case 'grid': {
            const gridSize = Math.ceil(Math.cbrt(count));
            const offset = (gridSize - 1) * spacing / 2;
            let added = 0;
            for (let x = 0; x < gridSize && added < count; x++) {
                for (let y = 0; y < gridSize && added < count; y++) {
                    for (let z = 0; z < gridSize && added < count; z++) {
                        positions.push({
                            x: x * spacing - offset,
                            y: y * spacing - offset,
                            z: z * spacing - offset
                        });
                        added++;
                    }
                }
            }
            break;
        }
        
        case 'spiral': {
            const turns = 5;
            const height = spacing * 4;
            for (let i = 0; i < count; i++) {
                const t = i / count;
                const angle = t * Math.PI * 2 * turns;
                const radius = spacing * (0.5 + t * 2);
                positions.push({
                    x: Math.cos(angle) * radius,
                    y: (t - 0.5) * height,
                    z: Math.sin(angle) * radius
                });
            }
            break;
        }
        
        case 'ring': {
            for (let i = 0; i < count; i++) {
                const angle = (i / count) * Math.PI * 2;
                const radius = spacing * 2;
                positions.push({
                    x: Math.cos(angle) * radius,
                    y: 0,
                    z: Math.sin(angle) * radius
                });
            }
            break;
        }
        
        case 'sphere-formation': {
            const phi = Math.PI * (3 - Math.sqrt(5));
            for (let i = 0; i < count; i++) {
                const y = 1 - (i / (count - 1)) * 2;
                const radius = Math.sqrt(1 - y * y);
                const theta = phi * i;
                const r = spacing * 2;
                positions.push({
                    x: Math.cos(theta) * radius * r,
                    y: y * r,
                    z: Math.sin(theta) * radius * r
                });
            }
            break;
        }
        
        case 'random': {
            const range = spacing * 3;
            for (let i = 0; i < count; i++) {
                positions.push({
                    x: (Math.random() - 0.5) * range * 2,
                    y: (Math.random() - 0.5) * range * 2,
                    z: (Math.random() - 0.5) * range * 2
                });
            }
            break;
        }
        
        case 'helix': {
            const helixTurns = 3;
            const helixHeight = spacing * 5;
            const helixRadius = spacing * 1.5;
            for (let i = 0; i < count; i++) {
                const t = i / count;
                const angle = t * Math.PI * 2 * helixTurns;
                // Double helix
                const strand = i % 2;
                const angleOffset = strand * Math.PI;
                positions.push({
                    x: Math.cos(angle + angleOffset) * helixRadius,
                    y: (t - 0.5) * helixHeight,
                    z: Math.sin(angle + angleOffset) * helixRadius
                });
            }
            break;
        }
        
        case 'wave': {
            const waveSize = Math.ceil(Math.sqrt(count));
            const waveSpacing = spacing * 0.8;
            const offset = (waveSize - 1) * waveSpacing / 2;
            let added = 0;
            for (let x = 0; x < waveSize && added < count; x++) {
                for (let z = 0; z < waveSize && added < count; z++) {
                    const xPos = x * waveSpacing - offset;
                    const zPos = z * waveSpacing - offset;
                    positions.push({
                        x: xPos,
                        y: Math.sin(x * 0.5) * Math.cos(z * 0.5) * spacing,
                        z: zPos
                    });
                    added++;
                }
            }
            break;
        }
        
        default:
            positions.push({ x: 0, y: 0, z: 0 });
    }
    
    return positions;
}

// ============================================
// MESH CREATION
// ============================================

export function createMeshGroup(shapeType, structureType, count, scale, spacing, material) {
    const group = new THREE.Group();
    const geometry = createGeometry(shapeType, scale);
    const positions = generatePositions(structureType, count, spacing);
    
    positions.forEach((pos, index) => {
        const mesh = new THREE.Mesh(geometry, material.clone());
        mesh.position.set(pos.x, pos.y, pos.z);
        mesh.userData = {
            index,
            initialPosition: { ...pos },
            randomOffset: Math.random() * Math.PI * 2,
            randomSpeed: 0.5 + Math.random()
        };
        group.add(mesh);
    });
    
    return group;
}
