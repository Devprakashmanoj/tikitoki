/**
 * Tikitoki - Movement Systems
 */

// ============================================
// MOVEMENT FUNCTIONS
// ============================================

export const movements = {

    rotate(group, time, speed) {
        group.rotation.x = time * 0.3 * speed;
        group.rotation.y = time * 0.5 * speed;
    },

    wave(group, time, speed) {
        group.children.forEach((mesh) => {
            const { initialPosition, randomOffset } = mesh.userData;
            const waveOffset = time * speed + randomOffset;
            mesh.position.y = initialPosition.y + Math.sin(waveOffset + initialPosition.x * 0.5) * 0.5;
            mesh.position.x = initialPosition.x + Math.sin(waveOffset * 0.7 + initialPosition.z * 0.3) * 0.3;
        });
        group.rotation.y = time * 0.1 * speed;
    },

    pulse(group, time, speed) {
        group.children.forEach((mesh) => {
            const { randomOffset, randomSpeed } = mesh.userData;
            const pulse = 0.8 + Math.sin(time * speed * 2 + randomOffset) * 0.3;
            mesh.scale.setScalar(pulse);
        });
        group.rotation.y = time * 0.2 * speed;
    },

    orbit(group, time, speed) {
        group.children.forEach((mesh) => {
            const { initialPosition, index, randomOffset } = mesh.userData;
            const distance = Math.sqrt(
                initialPosition.x ** 2 +
                initialPosition.y ** 2 +
                initialPosition.z ** 2
            ) || 1;
            const angle = time * speed * 0.5 + randomOffset;

            // Orbit around origin
            const orbitRadius = distance;
            mesh.position.x = Math.cos(angle) * orbitRadius * Math.sign(initialPosition.x || 1);
            mesh.position.z = Math.sin(angle) * orbitRadius;
            mesh.position.y = initialPosition.y + Math.sin(angle * 2) * 0.3;
        });
    },

    float(group, time, speed) {
        group.children.forEach((mesh) => {
            const { initialPosition, randomOffset, randomSpeed } = mesh.userData;
            const floatTime = time * speed * randomSpeed;
            mesh.position.x = initialPosition.x + Math.sin(floatTime + randomOffset) * 0.4;
            mesh.position.y = initialPosition.y + Math.sin(floatTime * 0.7 + randomOffset * 2) * 0.4;
            mesh.position.z = initialPosition.z + Math.cos(floatTime * 0.8 + randomOffset) * 0.4;

            mesh.rotation.x = Math.sin(floatTime) * 0.5;
            mesh.rotation.y = Math.cos(floatTime * 0.7) * 0.5;
        });
    },

    chaos(group, time, speed) {
        group.children.forEach((mesh) => {
            const { initialPosition, randomOffset, randomSpeed } = mesh.userData;
            const chaosTime = time * speed * randomSpeed;

            mesh.position.x = initialPosition.x + Math.sin(chaosTime * 2.3 + randomOffset) * 0.8;
            mesh.position.y = initialPosition.y + Math.sin(chaosTime * 1.7 + randomOffset * 1.3) * 0.8;
            mesh.position.z = initialPosition.z + Math.sin(chaosTime * 2.9 + randomOffset * 0.7) * 0.8;

            mesh.rotation.x = chaosTime * randomSpeed;
            mesh.rotation.y = chaosTime * randomSpeed * 1.3;
            mesh.rotation.z = chaosTime * randomSpeed * 0.7;
        });
    },

    breathe(group, time, speed) {
        const breathe = 0.8 + Math.sin(time * speed * 0.5) * 0.4;
        group.scale.setScalar(breathe);
        group.rotation.y = time * 0.1 * speed;

        group.children.forEach((mesh) => {
            const { randomOffset } = mesh.userData;
            mesh.rotation.x = Math.sin(time * speed + randomOffset) * 0.2;
            mesh.rotation.y = Math.cos(time * speed + randomOffset) * 0.2;
        });
    },

    'spiral-motion'(group, time, speed) {
        group.children.forEach((mesh) => {
            const { initialPosition, index, randomOffset } = mesh.userData;
            const t = time * speed * 0.5 + randomOffset;
            const spiralRadius = Math.sqrt(initialPosition.x ** 2 + initialPosition.z ** 2) || 1;
            const angle = Math.atan2(initialPosition.z, initialPosition.x) + t;

            mesh.position.x = Math.cos(angle) * spiralRadius;
            mesh.position.z = Math.sin(angle) * spiralRadius;
            mesh.position.y = initialPosition.y + Math.sin(t * 2) * 0.5;

            mesh.rotation.z = t;
        });
    }
};

// ============================================
// APPLY MOVEMENT
// ============================================

export function applyMovement(group, type, time, speed) {
    if (movements[type]) {
        movements[type](group, time, speed);
    }
}
