// main.js - Main application logic
const { useState, useRef, useEffect } = React;

function CribbageBoardDesigner() {
    // State management
    const [boardSvg, setBoardSvg] = useState(null);
    const [pathSvg, setPathSvg] = useState(null);
    const [boardDimensions, setBoardDimensions] = useState({ width: 800, height: 600 });
    const [pathDimensions, setPathDimensions] = useState({ width: 0, height: 0 });
    const [boardScale, setBoardScale] = useState(1);
    const [pathScale, setPathScale] = useState(1);
    const [autoScale, setAutoScale] = useState(true);
    const [pathOffsetX, setPathOffsetX] = useState(0);
    const [pathOffsetY, setPathOffsetY] = useState(0);
    const [blockScale, setBlockScale] = useState(1);
    const [tangentSampleDistance, setTangentSampleDistance] = useState(0.002);
    const [pegsPerSubBlock, setPegsPerSubBlock] = useState(5);
    const [numPlayers, setNumPlayers] = useState(2);
    const [blocks, setBlocks] = useState([]);
    const [selectedBlock, setSelectedBlock] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isRotating, setIsRotating] = useState(false);
    const [isRotateMode, setIsRotateMode] = useState(false);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const [initialRotation, setInitialRotation] = useState(0);
    const [initialMouseAngle, setInitialMouseAngle] = useState(0);
    const [showTangentPoints, setShowTangentPoints] = useState(false);
    const [tangentPoints, setTangentPoints] = useState([]);
    const [overlapDetection, setOverlapDetection] = useState(true);
    const [gridSnap, setGridSnap] = useState(false);
    const [gridSize, setGridSize] = useState(20);
    const [collisionTolerance, setCollisionTolerance] = useState(5);
    const [smoothAngles, setSmoothAngles] = useState(true);
    const [angleSmoothing, setAngleSmoothing] = useState(0.3);

    // Collision detection effect
    useEffect(() => {
        if (overlapDetection && blocks.length > 1) {
            const overlaps = collisionUtils.detectAllOverlaps(blocks, blockScale, collisionTolerance);
            setBlocks([...blocks]); // Trigger re-render with updated overlap status
        }
    }, [blocks.length, blockScale, overlapDetection, collisionTolerance]);

    // File upload handlers
    const handleFileUpload = (file, type) => {
        if (file && file.type === 'image/svg+xml') {
            const reader = new FileReader();
            reader.onload = (e) => {
                const svgContent = e.target.result;
                const dimensions = mathUtils.extractSvgDimensions(svgContent);
                
                if (type === 'board') {
                    setBoardSvg(svgContent);
                    setBoardDimensions(dimensions);
                    setBoardScale(1);
                    
                    if (autoScale && pathDimensions.width > 0) {
                        const newPathScale = mathUtils.calculateScale(dimensions, pathDimensions);
                        setPathScale(newPathScale);
                    }
                } else if (type === 'path') {
                    setPathSvg(svgContent);
                    setPathDimensions(dimensions);
                    setPathOffsetX(0);
                    setPathOffsetY(0);
                    
                    if (autoScale) {
                        const newPathScale = mathUtils.calculateScale(boardDimensions, dimensions);
                        setPathScale(newPathScale);
                    } else {
                        setPathScale(1);
                    }
                }
            };
            reader.readAsText(file);
        } else {
            alert('Please select a valid SVG file');
        }
    };

    // Block management
    const createBlock = () => {
        const canvasWidth = Math.max(boardDimensions.width * boardScale, window.innerWidth * 0.6);
        const canvasHeight = Math.max(boardDimensions.height * boardScale, window.innerHeight * 0.8);
        
        const newBlock = new CribbageBlock(
            `block-${blocks.length + 1}`,
            pegsPerSubBlock,
            numPlayers,
            { x: 0, y: 0 }
        );
        
        // Find free space for the new block
        const freePosition = collisionUtils.findNearestFreeSpace(
            blocks, newBlock, blockScale, canvasWidth, canvasHeight, gridSnap ? gridSize : 1
        );
        newBlock.setPosition(freePosition.x, freePosition.y);
        
        // Ensure all existing blocks also have peg holes
        const updatedBlocks = blocks.map(block => {
            if (!block.pegHoles || block.pegHoles.length === 0) {
                block.pegHoles = block.generatePegHoles();
            }
            return block;
        });
        
        setBlocks([...updatedBlocks, newBlock]);
        setSelectedBlock(newBlock);
    };

    const removeBlock = (blockId) => {
        setBlocks(blocks.filter(block => block.id !== blockId));
        if (selectedBlock && selectedBlock.id === blockId) {
            setSelectedBlock(null);
        }
    };

    const resetAllPadding = () => {
        blocks.forEach(block => {
            block.setPaddingAfter(0);
        });
        setBlocks([...blocks]);
    };

    const resolveAllOverlaps = () => {
        const canvasWidth = Math.max(boardDimensions.width * boardScale, window.innerWidth * 0.6);
        const canvasHeight = Math.max(boardDimensions.height * boardScale, window.innerHeight * 0.8);
        
        const remainingOverlaps = collisionUtils.resolveOverlaps(blocks, blockScale, canvasWidth, canvasHeight);
        setBlocks([...blocks]);
        
        if (remainingOverlaps.length > 0) {
            alert(`Resolved overlaps, but ${remainingOverlaps.length} overlaps remain. Consider adjusting block positions manually.`);
        }
    };

    // Auto-place blocks along path
    const autoPlaceBlocks = () => {
        if (blocks.length === 0 || !pathSvg || blocks.length === 1) return;
        
        const parser = new DOMParser();
        const svgDoc = parser.parseFromString(pathSvg, 'image/svg+xml');
        const pathElements = svgDoc.querySelectorAll('path, circle, rect, ellipse, line, polyline, polygon');
        
        if (pathElements.length === 0) return;
        
        const pathCenterX = ((boardDimensions.width * boardScale) - (pathDimensions.width * pathScale)) / 2 + pathOffsetX * boardScale;
        const pathCenterY = ((boardDimensions.height * boardScale) - (pathDimensions.height * pathScale)) / 2 + pathOffsetY * boardScale;
        
        const pathPointsWithTangents = [];
        const blockTangentPoints = [];
        const numSamplePoints = Math.max(blocks.length * 100, 1000);
        
        pathElements.forEach(element => {
            const points = pathProcessor.processElement(element, pathCenterX, pathCenterY, pathScale, tangentSampleDistance, numSamplePoints);
            pathPointsWithTangents.push(...points);
        });
        
        if (pathPointsWithTangents.length === 0) return;
        
        // Apply angle smoothing if enabled
        if (smoothAngles && pathPointsWithTangents.length > 2) {
            for (let i = 1; i < pathPointsWithTangents.length - 1; i++) {
                const prev = pathPointsWithTangents[i - 1];
                const curr = pathPointsWithTangents[i];
                const next = pathPointsWithTangents[i + 1];
                
                let prevAngle = prev.angle;
                let currAngle = curr.angle;
                let nextAngle = next.angle;
                
                // Handle angle wrapping
                while (currAngle - prevAngle > 180) prevAngle += 360;
                while (prevAngle - currAngle > 180) currAngle += 360;
                while (nextAngle - currAngle > 180) currAngle += 360;
                while (currAngle - nextAngle > 180) nextAngle += 360;
                
                const smoothedAngle = currAngle * (1 - angleSmoothing) + 
                                    (prevAngle + nextAngle) * 0.5 * angleSmoothing;
                
                pathPointsWithTangents[i].angle = mathUtils.normalizeAngle(smoothedAngle);
            }
        }
        
        // Calculate block positions
        const firstBlock = blocks[0];
        const firstBlockCenterX = firstBlock.position.x + firstBlock.getScaledDimensions(blockScale).width / 2;
        const firstBlockCenterY = firstBlock.position.y + firstBlock.getScaledDimensions(blockScale).height / 2;
        
        let closestPointIndex = 0;
        let minDistance = Infinity;
        
        pathPointsWithTangents.forEach((point, index) => {
            const distance = Math.sqrt(
                Math.pow(point.x - firstBlockCenterX, 2) + 
                Math.pow(point.y - firstBlockCenterY, 2)
            );
            if (distance < minDistance) {
                minDistance = distance;
                closestPointIndex = index;
            }
        });
        
        const totalPathPoints = pathPointsWithTangents.length;
        const spacingBetweenBlocks = totalPathPoints / blocks.length;
        
        let blockPositions = blocks.map((block, index) => {
            const targetPointIndex = (closestPointIndex + Math.round(index * spacingBetweenBlocks)) % totalPathPoints;
            return pathPointsWithTangents[targetPointIndex];
        });
        
        // Apply padding adjustments
        blockPositions = mathUtils.applyPaddingToBlockPositions(pathPointsWithTangents, blocks, blockPositions);
        
        // Place blocks at calculated positions
        blocks.forEach((block, index) => {
            const pointData = blockPositions[index];
            
            if (pointData) {
                const blockDims = block.getScaledDimensions(blockScale);
                
                let x = pointData.x - blockDims.width / 2;
                let y = pointData.y - blockDims.height / 2;
                
                const canvasWidth = Math.max(boardDimensions.width * boardScale, window.innerWidth * 0.6);
                const canvasHeight = Math.max(boardDimensions.height * boardScale, window.innerHeight * 0.8);
                
                x = Math.max(0, Math.min(canvasWidth - blockDims.width, x));
                y = Math.max(0, Math.min(canvasHeight - blockDims.height, y));
                
                if (gridSnap) {
                    const snapped = collisionUtils.snapToGrid({ x, y }, gridSize);
                    x = snapped.x;
                    y = snapped.y;
                }
                
                block.setPosition(x, y);
                block.setRotation(pointData.angle);
                
                if (pointData.tangentPoints) {
                    blockTangentPoints.push({
                        blockId: block.id,
                        points: pointData.tangentPoints
                    });
                }
            }
        });
        
        setTangentPoints(blockTangentPoints);
        setBlocks([...blocks]);
    };

    // Mouse handlers for dragging and rotation
    const handleMouseDown = (e, block) => {
        e.preventDefault();
        setSelectedBlock(block);
        
        const blockElement = e.currentTarget;
        const canvasRect = blockElement.parentElement.getBoundingClientRect();
        
        if (isRotateMode && selectedBlock?.id === block.id) {
            setIsRotating(true);
            setInitialRotation(block.rotation);
            
            const scaledDims = block.getScaledDimensions(blockScale);
            const blockCenterX = block.position.x + scaledDims.width / 2;
            const blockCenterY = block.position.y + scaledDims.height / 2;
            
            const mouseX = e.clientX - canvasRect.left;
            const mouseY = e.clientY - canvasRect.top;
            
            const initialAngle = Math.atan2(mouseY - blockCenterY, mouseX - blockCenterX) * (180 / Math.PI);
            setInitialMouseAngle(initialAngle);
        } else {
            setIsDragging(true);
            setDragOffset({
                x: e.clientX - canvasRect.left - block.position.x,
                y: e.clientY - canvasRect.top - block.position.y
            });
        }
    };

    const handleMouseMove = (e) => {
        if (!selectedBlock) return;
        
        if (isDragging) {
            const rect = e.currentTarget.getBoundingClientRect();
            const scaledDims = selectedBlock.getScaledDimensions(blockScale);
            let newX = Math.max(0, Math.min(rect.width - scaledDims.width, e.clientX - rect.left - dragOffset.x));
            let newY = Math.max(0, Math.min(rect.height - scaledDims.height, e.clientY - rect.top - dragOffset.y));
            
            if (gridSnap) {
                const snapped = collisionUtils.snapToGrid({ x: newX, y: newY }, gridSize);
                newX = snapped.x;
                newY = snapped.y;
            }
            
            selectedBlock.setPosition(newX, newY);
            
            if (overlapDetection) {
                collisionUtils.detectAllOverlaps(blocks, blockScale, collisionTolerance);
            }
            
            setBlocks([...blocks]);
        } else if (isRotating) {
            const canvas = e.currentTarget;
            const canvasRect = canvas.getBoundingClientRect();
            
            const scaledDims = selectedBlock.getScaledDimensions(blockScale);
            const blockCenterX = selectedBlock.position.x + scaledDims.width / 2;
            const blockCenterY = selectedBlock.position.y + scaledDims.height / 2;
            
            const mouseX = e.clientX - canvasRect.left;
            const mouseY = e.clientY - canvasRect.top;
            
            const currentAngle = Math.atan2(mouseY - blockCenterY, mouseX - blockCenterX) * (180 / Math.PI);
            const angleDifference = currentAngle - initialMouseAngle;
            const newRotation = initialRotation + angleDifference;
            
            selectedBlock.setRotation(newRotation);
            setBlocks([...blocks]);
        }
    };

    const handleMouseUp = () => {
        setIsDragging(false);
        setIsRotating(false);
        setDragOffset({ x: 0, y: 0 });
        setInitialRotation(0);
        setInitialMouseAngle(0);
    };

    const handleDoubleClick = (e, block) => {
        e.preventDefault();
        if (selectedBlock?.id === block.id) {
            setIsRotateMode(!isRotateMode);
        }
    };

    const rotateSelectedBlock = (degrees) => {
        if (!selectedBlock) return;
        selectedBlock.rotate(degrees);
        setBlocks([...blocks]);
    };

    const handleKeyDown = (e) => {
        if (!selectedBlock) return;
        
        if (e.key === 'r' || e.key === 'R') {
            rotateSelectedBlock(90);
        } else if (e.key === 'e' || e.key === 'E') {
            rotateSelectedBlock(-90);
        } else if (e.key === 'Escape') {
            setIsRotateMode(false);
        } else if (e.key === 'Delete' || e.key === 'Backspace') {
            removeBlock(selectedBlock.id);
        }
    };

    // Update tangent points when relevant parameters change
    const updateTangentPoints = () => {
        if (!pathSvg || blocks.length === 0 || !showTangentPoints) {
            setTangentPoints([]);
            return;
        }
        
        const parser = new DOMParser();
        const svgDoc = parser.parseFromString(pathSvg, 'image/svg+xml');
        const pathElements = svgDoc.querySelectorAll('path, circle, rect, ellipse, line, polyline, polygon');
        
        if (pathElements.length === 0) return;
        
        const pathCenterX = ((boardDimensions.width * boardScale) - (pathDimensions.width * pathScale)) / 2 + pathOffsetX * boardScale;
        const pathCenterY = ((boardDimensions.height * boardScale) - (pathDimensions.height * pathScale)) / 2 + pathOffsetY * boardScale;
        
        const pathPointsWithTangents = [];
        const numSamplePoints = Math.max(blocks.length * 50, 500);
        
        pathElements.forEach(element => {
            const points = pathProcessor.processElement(element, pathCenterX, pathCenterY, pathScale, tangentSampleDistance, numSamplePoints);
            pathPointsWithTangents.push(...points);
        });
        
        if (pathPointsWithTangents.length === 0) return;
        
        const blockTangentPoints = [];
        
        blocks.forEach(block => {
            const blockCenterX = block.position.x + block.getScaledDimensions(blockScale).width / 2;
            const blockCenterY = block.position.y + block.getScaledDimensions(blockScale).height / 2;
            
            let closestPointIndex = 0;
            let minDistance = Infinity;
            
            pathPointsWithTangents.forEach((point, index) => {
                const distance = Math.sqrt(
                    Math.pow(point.x - blockCenterX, 2) + 
                    Math.pow(point.y - blockCenterY, 2)
                );
                if (distance < minDistance) {
                    minDistance = distance;
                    closestPointIndex = index;
                }
            });
            
            const pointData = pathPointsWithTangents[closestPointIndex];
            if (pointData && pointData.tangentPoints) {
                blockTangentPoints.push({
                    blockId: block.id,
                    points: pointData.tangentPoints
                });
            }
        });
        
        setTangentPoints(blockTangentPoints);
    };

    useEffect(() => {
        if (showTangentPoints) {
            updateTangentPoints();
        }
    }, [tangentSampleDistance, showTangentPoints, pathSvg, pathScale, pathOffsetX, pathOffsetY, blockScale]);

    // Calculated values
    const totalBlocksNeeded = pegsPerSubBlock === 0 ? 0 : Math.ceil(120 / pegsPerSubBlock);
    const totalHolesInCurrentBlocks = blocks.reduce((sum, block) => sum + block.pegsPerSubBlock, 0);
    const totalOverlaps = blocks.filter(block => block.overlapping).length;

    // Render the application
    return React.createElement('div', {
        className: "main-container bg-gray-50 p-6",
        onKeyDown: handleKeyDown,
        tabIndex: 0
    }, [
        React.createElement('div', {
            key: 'container',
            className: "max-w-full mx-auto h-full"
        }, [
            React.createElement('h1', {
                key: 'title',
                className: "text-3xl font-bold text-gray-800 mb-6"
            }, 'Cribbage Board Layout Designer'),
            
            React.createElement('div', {
                key: 'main-grid',
                className: "grid grid-cols-1 lg:grid-cols-4 gap-6 h-full",
                style: { height: 'calc(100vh - 120px)' }
            }, [
                // Control Panel
                React.createElement('div', {
                    key: 'control-panel',
                    className: "lg:col-span-1 control-panel"
                }, [
                    React.createElement('div', {
                        key: 'config-panel',
                        className: "bg-white rounded-lg shadow-md p-6 mb-6"
                    }, [
                        React.createElement('h2', {
                            key: 'config-title',
                            className: "text-xl font-semibold mb-4 flex items-center"
                        }, [
                            React.createElement(Icons.Settings, {
                                key: 'settings-icon',
                                className: "mr-2",
                                size: 20
                            }),
                            'Configuration'
                        ]),
                        
                        // File Uploads
                        React.createElement('div', {
                            key: 'file-uploads',
                            className: "space-y-4 mb-6"
                        }, [
                            React.createElement(FileUpload, {
                                key: 'board-upload',
                                label: "Board Dimensions SVG",
                                onUpload: (file) => handleFileUpload(file, 'board'),
                                isLoaded: !!boardSvg
                            }),
                            React.createElement(FileUpload, {
                                key: 'path-upload',
                                label: "Peg Path SVG",
                                onUpload: (file) => handleFileUpload(file, 'path'),
                                isLoaded: !!pathSvg
                            })
                        ]),

                        // Collision & Grid Controls
                        React.createElement('div', {
                            key: 'collision-controls',
                            className: "space-y-4 mb-6"
                        }, [
                            React.createElement('h3', {
                                key: 'collision-title',
                                className: "text-lg font-medium flex items-center"
                            }, [
                                React.createElement(Icons.Grid, {
                                    key: 'grid-icon',
                                    className: "mr-2",
                                    size: 16
                                }),
                                'Collision & Grid'
                            ]),
                            
                            React.createElement('div', {
                                key: 'overlap-detection',
                                className: "flex items-center space-x-2"
                            }, [
                                React.createElement('input', {
                                    key: 'overlap-checkbox',
                                    type: "checkbox",
                                    id: "overlapDetection",
                                    checked: overlapDetection,
                                    onChange: (e) => setOverlapDetection(e.target.checked),
                                    className: "rounded"
                                }),
                                React.createElement('label', {
                                    key: 'overlap-label',
                                    htmlFor: "overlapDetection",
                                    className: "text-sm"
                                }, 'Detect overlaps')
                            ]),

                            React.createElement('div', {
                                key: 'grid-snap',
                                className: "flex items-center space-x-2"
                            }, [
                                React.createElement('input', {
                                    key: 'grid-checkbox',
                                    type: "checkbox",
                                    id: "gridSnap",
                                    checked: gridSnap,
                                    onChange: (e) => setGridSnap(e.target.checked),
                                    className: "rounded"
                                }),
                                React.createElement('label', {
                                    key: 'grid-label',
                                    htmlFor: "gridSnap",
                                    className: "text-sm"
                                }, 'Snap to grid')
                            ]),

                            gridSnap && React.createElement(Slider, {
                                key: 'grid-size-slider',
                                label: "Grid Size",
                                value: gridSize,
                                min: 5,
                                max: 50,
                                step: 5,
                                onChange: setGridSize,
                                unit: "px"
                            }),

                            React.createElement(Slider, {
                                key: 'collision-tolerance-slider',
                                label: "Collision Tolerance",
                                value: collisionTolerance,
                                min: 0,
                                max: 20,
                                step: 1,
                                onChange: setCollisionTolerance,
                                unit: "px"
                            }),

                            totalOverlaps > 0 && React.createElement('button', {
                                key: 'resolve-overlaps',
                                onClick: resolveAllOverlaps,
                                className: "w-full bg-orange-600 text-white px-4 py-2 rounded-md hover:bg-orange-700 transition-colors flex items-center justify-center"
                            }, [
                                React.createElement(Icons.Zap, {
                                    key: 'zap-icon',
                                    className: "mr-2",
                                    size: 16
                                }),
                                `Auto-Resolve Overlaps (${totalOverlaps})`
                            ])
                        ]),

                        // Block Configuration
                        React.createElement('div', {
                            key: 'block-config',
                            className: "space-y-4 mb-6"
                        }, [
                            React.createElement('h3', {
                                key: 'block-config-title',
                                className: "text-lg font-medium"
                            }, 'Block Configuration'),
                            
                            React.createElement('div', {
                                key: 'pegs-per-block'
                            }, [
                                React.createElement('label', {
                                    key: 'pegs-label',
                                    className: "block text-sm font-medium mb-2"
                                }, 'Pegs per Sub-block'),
                                React.createElement('select', {
                                    key: 'pegs-select',
                                    value: pegsPerSubBlock,
                                    onChange: (e) => setPegsPerSubBlock(parseInt(e.target.value)),
                                    className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                }, [
                                    React.createElement('option', { key: '4', value: 4 }, '4 pegs'),
                                    React.createElement('option', { key: '5', value: 5 }, '5 pegs'),
                                    React.createElement('option', { key: '6', value: 6 }, '6 pegs'),
                                    React.createElement('option', { key: '10', value: 10 }, '10 pegs')
                                ])
                            ]),
                            
                            React.createElement('div', {
                                key: 'num-players'
                            }, [
                                React.createElement('label', {
                                    key: 'players-label',
                                    className: "block text-sm font-medium mb-2"
                                }, 'Number of Players'),
                                React.createElement('select', {
                                    key: 'players-select',
                                    value: numPlayers,
                                    onChange: (e) => setNumPlayers(parseInt(e.target.value)),
                                    className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                }, [
                                    React.createElement('option', { key: '1', value: 1 }, '1 Player'),
                                    React.createElement('option', { key: '2', value: 2 }, '2 Players'),
                                    React.createElement('option', { key: '3', value: 3 }, '3 Players'),
                                    React.createElement('option', { key: '4', value: 4 }, '4 Players')
                                ])
                            ]),

                            React.createElement(Slider, {
                                key: 'block-scale-slider',
                                label: "Block Scale",
                                value: blockScale,
                                min: 0.1,
                                max: 5,
                                step: 0.1,
                                onChange: setBlockScale
                            }),

                            React.createElement('button', {
                                key: 'create-block',
                                onClick: createBlock,
                                className: "w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                            }, 'Create Block'),

                            blocks.length > 0 && pathSvg && React.createElement('div', {
                                key: 'auto-place-controls',
                                className: "space-y-2"
                            }, [
                                React.createElement('button', {
                                    key: 'auto-place',
                                    onClick: autoPlaceBlocks,
                                    className: "w-full bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
                                }, 'Auto-Place Around Path'),
                                
                                blocks.some(block => block.paddingAfter !== 0) && React.createElement('button', {
                                    key: 'reset-padding',
                                    onClick: resetAllPadding,
                                    className: "w-full bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition-colors text-sm"
                                }, 'Reset All Block Padding')
                            ])
                        ])
                    ]),

                    // Block List
                    React.createElement('div', {
                        key: 'block-list',
                        className: "bg-white rounded-lg shadow-md p-6"
                    }, [
                        React.createElement('h3', {
                            key: 'block-list-title',
                            className: "text-lg font-semibold mb-4 flex items-center"
                        }, [
                            'Created Blocks',
                            totalOverlaps > 0 && React.createElement(Icons.AlertTriangle, {
                                key: 'alert-icon',
                                size: 16,
                                className: "ml-2 text-red-500"
                            })
                        ]),
                        blocks.length === 0 ? 
                            React.createElement('p', {
                                key: 'no-blocks',
                                className: "text-gray-500"
                            }, 'No blocks created yet') :
                            React.createElement('div', {
                                key: 'block-items',
                                className: "space-y-2"
                            }, blocks.map((block) => 
                                React.createElement(BlockItem, {
                                    key: block.id,
                                    block: block,
                                    isSelected: selectedBlock?.id === block.id,
                                    onSelect: setSelectedBlock,
                                    onRemove: removeBlock
                                })
                            ))
                    ])
                ]),

                // Canvas Area (simplified for now - we can extract this to a separate component later)
                React.createElement('div', {
                    key: 'canvas-area',
                    className: "lg:col-span-3 canvas-area"
                }, [
                    React.createElement('div', {
                        key: 'canvas-container',
                        className: "bg-white rounded-lg shadow-md p-6 canvas-content"
                    }, [
                        React.createElement('h2', {
                            key: 'canvas-title',
                            className: "text-xl font-semibold mb-4 flex items-center"
                        }, [
                            'Board Preview',
                            totalOverlaps > 0 && React.createElement('div', {
                                key: 'overlap-indicator',
                                className: "ml-4 flex items-center text-red-600"
                            }, [
                                React.createElement(Icons.AlertTriangle, {
                                    key: 'alert-icon',
                                    size: 16,
                                    className: "mr-1"
                                }),
                                React.createElement('span', {
                                    key: 'overlap-text',
                                    className: "text-sm"
                                }, `${totalOverlaps} overlapping blocks`)
                            ])
                        ]),
                        
                        React.createElement('div', {
                            key: 'canvas-wrapper',
                            className: "flex-1 relative"
                        }, [
                            React.createElement('div', {
                                key: 'canvas',
                                className: "border-2 border-gray-200 rounded-lg bg-gray-50 relative overflow-auto absolute inset-0",
                                onMouseMove: handleMouseMove,
                                onMouseUp: handleMouseUp,
                                onMouseLeave: handleMouseUp,
                                style: {
                                    backgroundImage: gridSnap ? `radial-gradient(circle, #cbd5e0 1px, transparent 1px)` : 'none',
                                    backgroundSize: gridSnap ? `${gridSize}px ${gridSize}px` : 'auto'
                                }
                            }, [
                                React.createElement('div', {
                                    key: 'canvas-content',
                                    className: "relative",
                                    style: {
                                        width: Math.max(boardDimensions.width * boardScale, window.innerWidth * 0.6),
                                        height: Math.max(boardDimensions.height * boardScale, window.innerHeight * 0.8),
                                        minWidth: '600px',
                                        minHeight: '400px'
                                    }
                                }, [
                                    // Board SVG
                                    boardSvg && React.createElement('div', {
                                        key: 'board-svg',
                                        className: "absolute opacity-30",
                                        style: {
                                            width: boardDimensions.width * boardScale,
                                            height: boardDimensions.height * boardScale,
                                            transform: `scale(${boardScale})`,
                                            transformOrigin: 'top left'
                                        },
                                        dangerouslySetInnerHTML: { __html: boardSvg }
                                    }),

                                    // Path SVG
                                    pathSvg && boardSvg && React.createElement('div', {
                                        key: 'path-svg-with-board',
                                        className: "absolute opacity-60",
                                        style: {
                                            left: ((boardDimensions.width * boardScale) - (pathDimensions.width * pathScale)) / 2 + pathOffsetX * boardScale,
                                            top: ((boardDimensions.height * boardScale) - (pathDimensions.height * pathScale)) / 2 + pathOffsetY * boardScale,
                                            transform: `scale(${pathScale})`,
                                            transformOrigin: 'top left',
                                            width: pathDimensions.width,
                                            height: pathDimensions.height
                                        },
                                        dangerouslySetInnerHTML: { __html: pathSvg }
                                    }),

                                    pathSvg && !boardSvg && React.createElement('div', {
                                        key: 'path-svg-standalone',
                                        className: "absolute opacity-60",
                                        style: {
                                            left: `calc(50% + ${pathOffsetX}px)`,
                                            top: `calc(50% + ${pathOffsetY}px)`,
                                            transform: `translate(-50%, -50%) scale(${pathScale})`,
                                            transformOrigin: 'center center',
                                            width: pathDimensions.width,
                                            height: pathDimensions.height
                                        },
                                        dangerouslySetInnerHTML: { __html: pathSvg }
                                    }),

                                    // Blocks will be rendered here
                                    React.createElement('div', {
                                        key: 'blocks-container',
                                        className: "absolute inset-0 z-10 p-4"
                                    }, [
                                        // Render blocks here (simplified for now)
                                        blocks.length === 0 && !boardSvg && !pathSvg && React.createElement('div', {
                                            key: 'empty-state',
                                            className: "absolute inset-0 flex items-center justify-center"
                                        }, [
                                            React.createElement('div', {
                                                key: 'empty-text',
                                                className: "text-center"
                                            }, [
                                                React.createElement('p', {
                                                    key: 'empty-main',
                                                    className: "text-gray-500"
                                                }, 'Upload SVG files and create blocks to begin'),
                                                React.createElement('p', {
                                                    key: 'empty-help1',
                                                    className: "text-sm text-gray-400 mt-1"
                                                }, 'Single-click to move, double-click to toggle rotate mode'),
                                                React.createElement('p', {
                                                    key: 'empty-help2',
                                                    className: "text-xs text-gray-400"
                                                }, 'Use R/E keys for 90° rotations, Escape to exit rotate mode')
                                            ])
                                        ])
                                    ])
                                ])
                            ])
                        ])
                    ])
                ])
            ])
        ])
    ]);
}

// Render the app
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(React.createElement(CribbageBoardDesigner));