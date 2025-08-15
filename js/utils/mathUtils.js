// mathUtils.js - Mathematical utility functions
const mathUtils = {
    extractSvgDimensions: (svgContent) => {
        const parser = new DOMParser();
        const svgDoc = parser.parseFromString(svgContent, 'image/svg+xml');
        const svgElement = svgDoc.querySelector('svg');
        
        if (svgElement) {
            const width = parseFloat(svgElement.getAttribute('width')) || 
                        parseFloat(svgElement.getAttribute('viewBox')?.split(' ')[2]) || 100;
            const height = parseFloat(svgElement.getAttribute('height')) || 
                         parseFloat(svgElement.getAttribute('viewBox')?.split(' ')[3]) || 100;
            return { width, height };
        }
        return { width: 100, height: 100 };
    },

    calculateScale: (boardDims, pathDims, padding = 50) => {
        const availableWidth = boardDims.width - (padding * 2);
        const availableHeight = boardDims.height - (padding * 2);
        const scaleX = availableWidth / pathDims.width;
        const scaleY = availableHeight / pathDims.height;
        return Math.min(scaleX, scaleY, 1);
    },

    calculateBestFitLineAngle: (points) => {
        if (points.length < 2) return 0;
        
        if (points.length === 2) {
            const dx = points[1].x - points[0].x;
            const dy = points[1].y - points[0].y;
            const angle = Math.atan2(dy, dx) * (180 / Math.PI);
            return mathUtils.normalizeAngle(angle);
        }
        
        // Use robust linear regression with outlier handling
        let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0, sumYY = 0;
        const n = points.length;
        
        points.forEach(point => {
            sumX += point.x;
            sumY += point.y;
            sumXY += point.x * point.y;
            sumXX += point.x * point.x;
            sumYY += point.y * point.y;
        });
        
        const meanX = sumX / n;
        const meanY = sumY / n;
        
        // Calculate both X-on-Y and Y-on-X regressions
        const denominatorXY = n * sumXX - sumX * sumX;
        const denominatorYX = n * sumYY - sumY * sumY;
        
        let angle = 0;
        
        if (Math.abs(denominatorXY) > 0.001 && Math.abs(denominatorYX) > 0.001) {
            // Both regressions are valid, choose the more stable one
            const slopeXY = (n * sumXY - sumX * sumY) / denominatorXY;
            const slopeYX = (n * sumXY - sumX * sumY) / denominatorYX;
            
            // Calculate variance in X and Y to determine which regression to use
            const varX = (sumXX - sumX * sumX / n) / n;
            const varY = (sumYY - sumY * sumY / n) / n;
            
            if (varX > varY) {
                // Use Y-on-X regression (X has more variance)
                angle = Math.atan(slopeXY) * (180 / Math.PI);
            } else {
                // Use X-on-Y regression (Y has more variance)
                if (Math.abs(slopeYX) > 0.001) {
                    angle = Math.atan(1 / slopeYX) * (180 / Math.PI);
                } else {
                    angle = 90; // Vertical line
                }
            }
        } else if (Math.abs(denominatorXY) > 0.001) {
            // Only X-on-Y regression is valid
            const slope = (n * sumXY - sumX * sumY) / denominatorXY;
            angle = Math.atan(slope) * (180 / Math.PI);
        } else if (Math.abs(denominatorYX) > 0.001) {
            // Only Y-on-X regression is valid
            const slope = (n * sumXY - sumX * sumY) / denominatorYX;
            if (Math.abs(slope) > 0.001) {
                angle = Math.atan(1 / slope) * (180 / Math.PI);
            } else {
                angle = 90; // Vertical line
            }
        } else {
            // Fall back to simple two-point calculation
            const dx = points[points.length - 1].x - points[0].x;
            const dy = points[points.length - 1].y - points[0].y;
            angle = Math.atan2(dy, dx) * (180 / Math.PI);
        }
        
        return mathUtils.normalizeAngle(angle);
    },

    normalizeAngle: (angle) => {
        // Normalize angle to [-180, 180] range
        while (angle > 180) angle -= 360;
        while (angle < -180) angle += 360;
        return angle;
    },

    // Apply padding-aware spacing to block positions
    applyPaddingToBlockPositions: (pathPoints, blocks, blockPositions) => {
        if (!pathPoints || !blocks || !blockPositions || blocks.length <= 1) {
            return blockPositions;
        }

        const adjustedPositions = [...blockPositions];
        const totalPathPoints = pathPoints.length;
        
        // Calculate cumulative padding adjustments
        let cumulativePadding = 0;
        
        for (let i = 0; i < blocks.length; i++) {
            const block = blocks[i];
            const currentPos = blockPositions[i];
            
            if (!currentPos) continue;
            
            // Find current index in path
            let currentIndex = 0;
            let minDistance = Infinity;
            
            pathPoints.forEach((point, index) => {
                const distance = Math.sqrt(
                    Math.pow(point.x - currentPos.x, 2) + 
                    Math.pow(point.y - currentPos.y, 2)
                );
                if (distance < minDistance) {
                    minDistance = distance;
                    currentIndex = index;
                }
            });
            
            // Apply cumulative padding
            const paddedIndex = (currentIndex + cumulativePadding) % totalPathPoints;
            adjustedPositions[i] = pathPoints[paddedIndex];
            
            // Add this block's padding to cumulative total
            if (block.paddingAfter !== 0) {
                // Convert padding pixels to path point indices (can be negative)
                const paddingInPoints = Math.round(block.paddingAfter / 5); // Approximate conversion
                cumulativePadding += paddingInPoints;
            }
        }
        
        return adjustedPositions;
    }
};

// Export for use in other modules
window.mathUtils = mathUtils;