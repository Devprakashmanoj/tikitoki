/**
 * Tikitoki - Visual Styles
 */
import * as THREE from 'three';

// ============================================
// MATERIAL CREATORS
// ============================================

export const styles = {

    neon(primaryColor, secondaryColor) {
        return new THREE.MeshStandardMaterial({
            color: primaryColor,
            emissive: primaryColor,
            emissiveIntensity: 0.8,
            metalness: 0.3,
            roughness: 0.4
        });
    },

    wireframe(primaryColor, secondaryColor) {
        return new THREE.MeshBasicMaterial({
            color: primaryColor,
            wireframe: true,
            transparent: true,
            opacity: 0.9
        });
    },

    holographic(primaryColor, secondaryColor) {
        return new THREE.MeshPhysicalMaterial({
            color: primaryColor,
            metalness: 1,
            roughness: 0.1,
            iridescence: 1,
            iridescenceIOR: 1.5,
            iridescenceThicknessRange: [100, 400],
            clearcoat: 1,
            clearcoatRoughness: 0.1
        });
    },

    glass(primaryColor, secondaryColor) {
        return new THREE.MeshPhysicalMaterial({
            color: primaryColor,
            metalness: 0,
            roughness: 0,
            transmission: 0.9,
            thickness: 0.5,
            ior: 1.5,
            transparent: true,
            opacity: 0.8
        });
    },

    metallic(primaryColor, secondaryColor) {
        return new THREE.MeshStandardMaterial({
            color: primaryColor,
            metalness: 1,
            roughness: 0.2,
            envMapIntensity: 1
        });
    },

    gradient(primaryColor, secondaryColor) {
        // Create a gradient texture
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');

        const gradient = ctx.createLinearGradient(0, 0, 256, 256);
        gradient.addColorStop(0, primaryColor.getStyle());
        gradient.addColorStop(1, secondaryColor.getStyle());

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 256, 256);

        const texture = new THREE.CanvasTexture(canvas);

        return new THREE.MeshStandardMaterial({
            map: texture,
            metalness: 0.3,
            roughness: 0.5
        });
    },

    flat(primaryColor, secondaryColor) {
        return new THREE.MeshBasicMaterial({
            color: primaryColor
        });
    },

    chrome(primaryColor, secondaryColor) {
        return new THREE.MeshStandardMaterial({
            color: 0xffffff,
            metalness: 1,
            roughness: 0,
            envMapIntensity: 1.5
        });
    }
};

// ============================================
// CREATE MATERIAL
// ============================================

export function createMaterial(styleType, primaryColor, secondaryColor) {
    const primary = new THREE.Color(primaryColor);
    const secondary = new THREE.Color(secondaryColor);

    if (styles[styleType]) {
        return styles[styleType](primary, secondary);
    }

    return styles.neon(primary, secondary);
}

// ============================================
// UPDATE MATERIAL COLORS
// ============================================

export function updateMaterialColors(group, primaryColor, secondaryColor, styleType) {
    const primary = new THREE.Color(primaryColor);
    const secondary = new THREE.Color(secondaryColor);

    group.children.forEach((mesh) => {
        if (mesh.material) {
            if (mesh.material.color) {
                mesh.material.color.copy(primary);
            }
            if (mesh.material.emissive) {
                mesh.material.emissive.copy(primary);
            }
        }
    });
}
