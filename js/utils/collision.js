// collision.js - Collision detection utilities
const collisionUtils = {
    detectAllOverlaps: (blocks, blockScale, tolerance = 5) => {
        const overlaps = [];
        
        for (let i = 0; i < blocks.length; i++) {
            blocks[i].overlapping = false;
            blocks[i].overlappingWith = [];
            
            for (let j = i + 1; j < blocks.length; j++) {
                if (blocks[i].isOverlappingWith(blocks[j], blockScale, tolerance)) {
                    blocks[i].overlapping = true;
                    blocks[j].overlapping = true;
                    blocks[i].overlappingWith.push(blocks[j].id);
                    blocks[j].overlappingWith.push(blocks[i].id);
                    
                    overlaps.push({
                        block1: blocks[i],
                        block2: blocks[j],
                        area: blocks[i].getOverlapArea(blocks[j], blockScale)
                    });
                }
            }
        }
        
        return overlaps;
    },

    resolveOverlaps: (blocks, blockScale, canvasWidth, canvasHeight, iterations = 10) => {
        for (let iter = 0; iter < iterations; iter++) {
            const overlaps = collisionUtils.detectAllOverlaps(blocks, blockScale, 0);
            
            if (overlaps.length === 0) break;
            
            overlaps.sort((a, b) => b.area.area - a.area.area);
            
            overlaps.forEach(overlap => {
                const { block1, block2 } = overlap;
                const resolution = block1.getOverlapResolutionVector(block2, blockScale);
                
                const moveDistance = 0.5;
                
                let newX1 = block1.position.x + resolution.x * moveDistance;
                let newY1 = block1.position.y + resolution.y * moveDistance;
                let newX2 = block2.position.x - resolution.x * moveDistance;
                let newY2 = block2.position.y - resolution.y * moveDistance;
                
                const dims1 = block1.getScaledDimensions(blockScale);
                const dims2 = block2.getScaledDimensions(blockScale);
                
                newX1 = Math.max(0, Math.min(canvasWidth - dims1.width, newX1));
                newY1 = Math.max(0, Math.min(canvasHeight - dims1.height, newY1));
                newX2 = Math.max(0, Math.min(canvasWidth - dims2.width, newX2));
                newY2 = Math.max(0, Math.min(canvasHeight - dims2.height, newY2));
                
                block1.setPosition(newX1, newY1);
                block2.setPosition(newX2, newY2);
            });
        }
        
        return collisionUtils.detectAllOverlaps(blocks, blockScale);
    },

    snapToGrid: (position, gridSize) => {
        return {
            x: Math.round(position.x / gridSize) * gridSize,
            y: Math.round(position.y / gridSize) * gridSize
        };
    },

    findNearestFreeSpace: (blocks, newBlock, blockScale, canvasWidth, canvasHeight, gridSize = 20) => {
        const dims = newBlock.getScaledDimensions(blockScale);
        const centerX = (canvasWidth - dims.width) / 2;
        const centerY = (canvasHeight - dims.height) / 2;
        
        newBlock.setPosition(centerX, centerY);
        if (!collisionUtils.wouldOverlap(newBlock, blocks, blockScale)) {
            return collisionUtils.snapToGrid(newBlock.position, gridSize);
        }
        
        for (let radius = gridSize; radius < Math.max(canvasWidth, canvasHeight) / 2; radius += gridSize) {
            for (let angle = 0; angle < 360; angle += 15) {
                const rad = (angle * Math.PI) / 180;
                const x = centerX + radius * Math.cos(rad);
                const y = centerY + radius * Math.sin(rad);
                
                const constrainedX = Math.max(0, Math.min(canvasWidth - dims.width, x));
                const constrainedY = Math.max(0, Math.min(canvasHeight - dims.height, y));
                
                newBlock.setPosition(constrainedX, constrainedY);
                if (!collisionUtils.wouldOverlap(newBlock, blocks, blockScale)) {
                    return collisionUtils.snapToGrid(newBlock.position, gridSize);
                }
            }
        }
        
        return collisionUtils.snapToGrid({ x: centerX, y: centerY }, gridSize);
    },

    wouldOverlap: (block, otherBlocks, blockScale, tolerance = 5) => {
        return otherBlocks.some(otherBlock => 
            otherBlock.id !== block.id && block.isOverlappingWith(otherBlock, blockScale, tolerance)
        );
    }
};

// Export for use in other modules
window.collisionUtils = collisionUtils;