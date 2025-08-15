// pathProcessor.js - SVG path processing functions
const pathProcessor = {
    processPath: (element, pathCenterX, pathCenterY, pathScale, tangentSampleDistance, numSamplePoints) => {
        const pathLength = element.getTotalLength ? element.getTotalLength() : 0;
        const points = [];
        
        if (pathLength > 0) {
            // First pass: collect all path points
            const rawPoints = [];
            for (let i = 0; i <= numSamplePoints; i++) {
                const t = i / numSamplePoints;
                const point = element.getPointAtLength(t * pathLength);
                rawPoints.push({
                    x: pathCenterX + (point.x * pathScale),
                    y: pathCenterY + (point.y * pathScale),
                    pathProgress: t
                });
            }
            
            // Second pass: calculate tangent angles using smoothed approach
            for (let i = 0; i < rawPoints.length; i++) {
                const sampleRadius = Math.max(1, Math.floor(numSamplePoints * tangentSampleDistance));
                const startIdx = Math.max(0, i - sampleRadius);
                const endIdx = Math.min(rawPoints.length - 1, i + sampleRadius);
                
                // Collect sample points for tangent calculation
                const samplePoints = [];
                for (let j = startIdx; j <= endIdx; j++) {
                    samplePoints.push(rawPoints[j]);
                }
                
                let tangentAngle = 0;
                if (samplePoints.length >= 2) {
                    if (samplePoints.length === 2) {
                        const dx = samplePoints[1].x - samplePoints[0].x;
                        const dy = samplePoints[1].y - samplePoints[0].y;
                        tangentAngle = Math.atan2(dy, dx) * (180 / Math.PI);
                    } else {
                        tangentAngle = mathUtils.calculateBestFitLineAngle(samplePoints);
                    }
                }
                
                // Normalize angle
                tangentAngle = mathUtils.normalizeAngle(tangentAngle);
                
                // Create visualization points for debugging
                const tangentPoints = samplePoints.length >= 3 ? [
                    samplePoints[0],
                    samplePoints[Math.floor(samplePoints.length / 2)],
                    samplePoints[samplePoints.length - 1]
                ] : samplePoints;
                
                points.push({
                    x: rawPoints[i].x,
                    y: rawPoints[i].y,
                    angle: tangentAngle,
                    pathProgress: rawPoints[i].pathProgress,
                    tangentPoints: tangentPoints
                });
            }
        }
        return points;
    },

    processCircle: (element, pathCenterX, pathCenterY, pathScale, tangentSampleDistance, numSamplePoints) => {
        const cx = parseFloat(element.getAttribute('cx') || 0);
        const cy = parseFloat(element.getAttribute('cy') || 0);
        const r = parseFloat(element.getAttribute('r') || 0);
        const points = [];
        
        for (let i = 0; i < numSamplePoints; i++) {
            const angle = (i / numSamplePoints) * 2 * Math.PI;
            
            // For circles, the tangent angle is perpendicular to the radius
            const tangentAngle = mathUtils.normalizeAngle((angle + Math.PI / 2) * (180 / Math.PI));
            
            // Create sample points for visualization
            const deltaAngle = tangentSampleDistance * 2 * Math.PI;
            const angles = [angle - deltaAngle, angle, angle + deltaAngle];
            const tangentPoints = angles.map(a => ({
                x: pathCenterX + ((cx + r * Math.cos(a)) * pathScale),
                y: pathCenterY + ((cy + r * Math.sin(a)) * pathScale)
            }));
            
            points.push({
                x: pathCenterX + ((cx + r * Math.cos(angle)) * pathScale),
                y: pathCenterY + ((cy + r * Math.sin(angle)) * pathScale),
                angle: tangentAngle,
                pathProgress: i / numSamplePoints,
                tangentPoints: tangentPoints
            });
        }
        return points;
    },

    processRect: (element, pathCenterX, pathCenterY, pathScale, tangentSampleDistance, numSamplePoints) => {
        const x = parseFloat(element.getAttribute('x') || 0);
        const y = parseFloat(element.getAttribute('y') || 0);
        const width = parseFloat(element.getAttribute('width') || 0);
        const height = parseFloat(element.getAttribute('height') || 0);
        const points = [];
        
        const perimeter = 2 * (width + height);
        for (let i = 0; i < numSamplePoints; i++) {
            const distance = (i / numSamplePoints) * perimeter;
            let px, py, tangentAngle;
            
            // Calculate position and exact tangent angle for each edge
            if (distance <= width) {
                // Top edge
                px = x + distance;
                py = y;
                tangentAngle = 0;
            } else if (distance <= width + height) {
                // Right edge
                px = x + width;
                py = y + (distance - width);
                tangentAngle = 90;
            } else if (distance <= 2 * width + height) {
                // Bottom edge
                px = x + width - (distance - width - height);
                py = y + height;
                tangentAngle = 180;
            } else {
                // Left edge
                px = x;
                py = y + height - (distance - 2 * width - height);
                tangentAngle = 270;
            }
            
            tangentAngle = mathUtils.normalizeAngle(tangentAngle);
            
            // Create sample points for visualization
            const delta = perimeter * tangentSampleDistance;
            const prevDistance = Math.max(0, distance - delta);
            const nextDistance = Math.min(perimeter, distance + delta);
            
            const getPointFromDistance = (d) => {
                d = ((d % perimeter) + perimeter) % perimeter; // Handle wrapping
                if (d <= width) return { x: x + d, y: y };
                if (d <= width + height) return { x: x + width, y: y + (d - width) };
                if (d <= 2 * width + height) return { x: x + width - (d - width - height), y: y + height };
                return { x: x, y: y + height - (d - 2 * width - height) };
            };
            
            const tangentPoints = [
                getPointFromDistance(prevDistance),
                { x: px, y: py },
                getPointFromDistance(nextDistance)
            ].map(p => ({
                x: pathCenterX + (p.x * pathScale),
                y: pathCenterY + (p.y * pathScale)
            }));
            
            points.push({
                x: pathCenterX + (px * pathScale),
                y: pathCenterY + (py * pathScale),
                angle: tangentAngle,
                pathProgress: i / numSamplePoints,
                tangentPoints: tangentPoints
            });
        }
        return points;
    },

    processEllipse: (element, pathCenterX, pathCenterY, pathScale, tangentSampleDistance, numSamplePoints) => {
        const cx = parseFloat(element.getAttribute('cx') || 0);
        const cy = parseFloat(element.getAttribute('cy') || 0);
        const rx = parseFloat(element.getAttribute('rx') || 0);
        const ry = parseFloat(element.getAttribute('ry') || 0);
        const points = [];
        
        for (let i = 0; i < numSamplePoints; i++) {
            const t = (i / numSamplePoints) * 2 * Math.PI;
            
            // For ellipses, calculate the exact tangent angle using calculus
            // dx/dt = -rx * sin(t), dy/dt = ry * cos(t)
            const dxdt = -rx * Math.sin(t);
            const dydt = ry * Math.cos(t);
            const tangentAngle = mathUtils.normalizeAngle(Math.atan2(dydt, dxdt) * (180 / Math.PI));
            
            // Create sample points for visualization
            const deltaAngle = tangentSampleDistance * 2 * Math.PI;
            const angles = [t - deltaAngle, t, t + deltaAngle];
            const tangentPoints = angles.map(angle => ({
                x: pathCenterX + ((cx + rx * Math.cos(angle)) * pathScale),
                y: pathCenterY + ((cy + ry * Math.sin(angle)) * pathScale)
            }));
            
            points.push({
                x: pathCenterX + ((cx + rx * Math.cos(t)) * pathScale),
                y: pathCenterY + ((cy + ry * Math.sin(t)) * pathScale),
                angle: tangentAngle,
                pathProgress: i / numSamplePoints,
                tangentPoints: tangentPoints
            });
        }
        return points;
    },

    processElement: (element, pathCenterX, pathCenterY, pathScale, tangentSampleDistance, numSamplePoints) => {
        const tagName = element.tagName.toLowerCase();
        
        switch (tagName) {
            case 'path':
                return pathProcessor.processPath(element, pathCenterX, pathCenterY, pathScale, tangentSampleDistance, numSamplePoints);
            case 'circle':
                return pathProcessor.processCircle(element, pathCenterX, pathCenterY, pathScale, tangentSampleDistance, numSamplePoints);
            case 'rect':
                return pathProcessor.processRect(element, pathCenterX, pathCenterY, pathScale, tangentSampleDistance, numSamplePoints);
            case 'ellipse':
                return pathProcessor.processEllipse(element, pathCenterX, pathCenterY, pathScale, tangentSampleDistance, numSamplePoints);
            default:
                return [];
        }
    }
};

// Export for use in other modules
window.pathProcessor = pathProcessor;