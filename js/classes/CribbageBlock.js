// CribbageBlock.js - Block class with collision detection
class CribbageBlock {
    constructor(id, pegsPerSubBlock, numPlayers, position = { x: 0, y: 0 }) {
        this.id = id;
        this.pegsPerSubBlock = pegsPerSubBlock;
        this.numPlayers = numPlayers;
        this.position = position;
        this.rotation = 0;
        this.totalPegs = pegsPerSubBlock * numPlayers;
        this.pegHoles = this.generatePegHoles();
        this.overlapping = false;
        this.overlappingWith = [];
        this.paddingAfter = 0; // New padding property
    }

    getDimensions() {
        return { 
            width: Math.max(this.pegsPerSubBlock * 20, 80), 
            height: Math.max(this.numPlayers * 15, 60) 
        };
    }

    getScaledDimensions(scale = 1) {
        const dims = this.getDimensions();
        return { width: dims.width * scale, height: dims.height * scale };
    }

    getBounds(scale = 1) {
        const dims = this.getScaledDimensions(scale);
        return {
            left: this.position.x,
            right: this.position.x + dims.width,
            top: this.position.y,
            bottom: this.position.y + dims.height,
            width: dims.width,
            height: dims.height,
            centerX: this.position.x + dims.width / 2,
            centerY: this.position.y + dims.height / 2
        };
    }

    isOverlappingWith(otherBlock, scale = 1, tolerance = 5) {
        const bounds1 = this.getBounds(scale);
        const bounds2 = otherBlock.getBounds(scale);
        
        return !(
            bounds1.right <= bounds2.left + tolerance ||
            bounds1.left >= bounds2.right - tolerance ||
            bounds1.bottom <= bounds2.top + tolerance ||
            bounds1.top >= bounds2.bottom - tolerance
        );
    }

    getOverlapArea(otherBlock, scale = 1) {
        const bounds1 = this.getBounds(scale);
        const bounds2 = otherBlock.getBounds(scale);
        
        const overlapLeft = Math.max(bounds1.left, bounds2.left);
        const overlapRight = Math.min(bounds1.right, bounds2.right);
        const overlapTop = Math.max(bounds1.top, bounds2.top);
        const overlapBottom = Math.min(bounds1.bottom, bounds2.bottom);
        
        if (overlapLeft < overlapRight && overlapTop < overlapBottom) {
            return {
                width: overlapRight - overlapLeft,
                height: overlapBottom - overlapTop,
                area: (overlapRight - overlapLeft) * (overlapBottom - overlapTop)
            };
        }
        return { width: 0, height: 0, area: 0 };
    }

    getOverlapResolutionVector(otherBlock, scale = 1) {
        const bounds1 = this.getBounds(scale);
        const bounds2 = otherBlock.getBounds(scale);
        
        const centerDx = bounds1.centerX - bounds2.centerX;
        const centerDy = bounds1.centerY - bounds2.centerY;
        
        const overlapX = Math.min(bounds1.right - bounds2.left, bounds2.right - bounds1.left);
        const overlapY = Math.min(bounds1.bottom - bounds2.top, bounds2.bottom - bounds1.top);
        
        if (overlapX < overlapY) {
            return {
                x: centerDx > 0 ? overlapX : -overlapX,
                y: 0
            };
        } else {
            return {
                x: 0,
                y: centerDy > 0 ? overlapY : -overlapY
            };
        }
    }

    generatePegHoles() {
        const holes = [];
        const dims = this.getDimensions();
        const pegSpacing = dims.width / this.pegsPerSubBlock;
        const rowSpacing = dims.height / this.numPlayers;
        const pegRadius = 3;
        
        for (let player = 0; player < this.numPlayers; player++) {
            for (let peg = 0; peg < this.pegsPerSubBlock; peg++) {
                holes.push({
                    x: (peg + 0.5) * pegSpacing,
                    y: (player + 0.5) * rowSpacing,
                    radius: pegRadius,
                    player: player,
                    pegIndex: peg
                });
            }
        }
        return holes;
    }

    setPosition(x, y) { this.position = { x, y }; }
    setRotation(degrees) { this.rotation = degrees; }
    rotate(degrees) { this.rotation += degrees; }
    setPaddingAfter(padding) { this.paddingAfter = padding; } // Allow negative values
}

// Export for use in other modules
window.CribbageBlock = CribbageBlock;