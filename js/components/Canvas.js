// Canvas.js - Canvas visualization component
const Canvas = ({
    boardSvg,
    pathSvg,
    boardDimensions,
    pathDimensions,
    boardScale,
    pathScale,
    pathOffsetX,
    pathOffsetY,
    blocks,
    selectedBlock,
    blockScale,
    gridSnap,
    gridSize,
    tangentPoints,
    showTangentPoints,
    isDragging,
    isRotating,
    isRotateMode,
    onMouseMove,
    onMouseUp,
    onMouseDown,
    onDoubleClick
}) => {
    const canvasWidth = Math.max(boardDimensions.width * boardScale, window.innerWidth * 0.6);
    const canvasHeight = Math.max(boardDimensions.height * boardScale, window.innerHeight * 0.8);

    return React.createElement('div', {
        className: "border-2 border-gray-200 rounded-lg bg-gray-50 relative overflow-auto absolute inset-0",
        onMouseMove: onMouseMove,
        onMouseUp: onMouseUp,
        onMouseLeave: onMouseUp,
        style: {
            backgroundImage: gridSnap ? `radial-gradient(circle, #cbd5e0 1px, transparent 1px)` : 'none',
            backgroundSize: gridSnap ? `${gridSize}px ${gridSize}px` : 'auto'
        }
    }, [
        React.createElement('div', {
            key: 'canvas-content',
            className: "relative",
            style: {
                width: canvasWidth,
                height: canvasHeight,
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

            React.createElement('div', {
                key: 'blocks-container',
                className: "absolute inset-0 z-10 p-4"
            }, [
                // Tangent Points Visualization
                showTangentPoints && tangentPoints.map((blockTangent, blockIndex) => 
                    blockTangent.points.map((point, pointIndex) => 
                        React.createElement('div', {
                            key: `${blockTangent.blockId}-tangent-${pointIndex}`,
                            className: "absolute pointer-events-none",
                            style: {
                                left: point.x - 3,
                                top: point.y - 3,
                                width: 6,
                                height: 6,
                                backgroundColor: pointIndex === 0 ? '#ef4444' : pointIndex === 1 ? '#22c55e' : '#3b82f6',
                                borderRadius: '50%',
                                zIndex: 20,
                                border: '1px solid white',
                                boxShadow: '0 0 3px rgba(0,0,0,0.3)'
                            },
                            title: `${blockTangent.blockId} - Point ${pointIndex + 1}`
                        })
                    )
                ),

                // Tangent Lines
                showTangentPoints && tangentPoints.map((blockTangent, blockIndex) => 
                    blockTangent.points.length === 3 && React.createElement('svg', {
                        key: `${blockTangent.blockId}-lines`,
                        className: "absolute pointer-events-none",
                        style: {
                            left: 0,
                            top: 0,
                            width: '100%',
                            height: '100%',
                            zIndex: 15
                        }
                    }, [
                        React.createElement('line', {
                            key: 'line1',
                            x1: blockTangent.points[0].x,
                            y1: blockTangent.points[0].y,
                            x2: blockTangent.points[1].x,
                            y2: blockTangent.points[1].y,
                            stroke: "#fbbf24",
                            strokeWidth: "1",
                            strokeDasharray: "2,2"
                        }),
                        React.createElement('line', {
                            key: 'line2',
                            x1: blockTangent.points[1].x,
                            y1: blockTangent.points[1].y,
                            x2: blockTangent.points[2].x,
                            y2: blockTangent.points[2].y,
                            stroke: "#fbbf24",
                            strokeWidth: "1",
                            strokeDasharray: "2,2"
                        }),
                        React.createElement('line', {
                            key: 'line3',
                            x1: blockTangent.points[0].x,
                            y1: blockTangent.points[0].y,
                            x2: blockTangent.points[2].x,
                            y2: blockTangent.points[2].y,
                            stroke: "#8b5cf6",
                            strokeWidth: "2",
                            opacity: "0.7"
                        })
                    ])
                ),

                // Blocks
                blocks.map((block) => 
                    React.createElement('div', {
                        key: block.id,
                        className: `absolute border-2 rounded-md p-2 transition-all select-none ${
                            selectedBlock?.id === block.id
                                ? isRotateMode 
                                    ? 'border-green-500 bg-green-100' 
                                    : 'border-blue-500 bg-blue-100'
                                : block.overlapping
                                    ? 'border-red-500 bg-red-100 overlap-warning'
                                    : 'border-gray-400 bg-white bg-opacity-80'
                        } ${isDragging && selectedBlock?.id === block.id ? 'shadow-lg scale-105 cursor-move' : ''} ${isRotating && selectedBlock?.id === block.id ? 'shadow-lg cursor-crosshair' : isRotateMode && selectedBlock?.id === block.id ? 'cursor-crosshair' : 'cursor-pointer'}`,
                        style: {
                            left: block.position.x,
                            top: block.position.y,
                            width: block.getScaledDimensions(blockScale).width,
                            height: block.getScaledDimensions(blockScale).height,
                            transform: `rotate(${block.rotation}deg)`,
                            transformOrigin: 'center center'
                        },
                        onMouseDown: (e) => onMouseDown(e, block),
                        onDoubleClick: (e) => onDoubleClick(e, block),
                        onClick: () => {} // Handle block selection if needed
                    }, [
                        // Block Label
                        React.createElement('div', {
                            key: 'label',
                            className: "absolute inset-0 text-xs font-medium pointer-events-none text-gray-700 flex items-center justify-center"
                        }, [
                            React.createElement('div', {
                                key: 'label-content',
                                className: "text-center"
                            }, [
                                React.createElement('div', {
                                    key: 'block-number'
                                }, block.id.split('-')[1]),
                                block.overlapping && React.createElement(Icons.AlertTriangle, {
                                    key: 'warning-icon',
                                    size: 12,
                                    className: "text-red-500 mx-auto mt-1"
                                })
                            ])
                        ]),
                        
                        // Peg Holes
                        block.pegHoles && block.pegHoles.map((hole, holeIndex) => 
                            React.createElement('div', {
                                key: `hole-${holeIndex}`,
                                className: "absolute pointer-events-none",
                                style: {
                                    left: (hole.x * blockScale) - (hole.radius * blockScale),
                                    top: (hole.y * blockScale) - (hole.radius * blockScale),
                                    width: hole.radius * 2 * blockScale,
                                    height: hole.radius * 2 * blockScale,
                                    backgroundColor: hole.player === 0 ? '#dc2626' : hole.player === 1 ? '#2563eb' : hole.player === 2 ? '#16a34a' : '#ca8a04',
                                    borderRadius: '50%',
                                    border: '1px solid #374151',
                                    opacity: 0.8
                                },
                                title: `Player ${hole.player + 1}, Peg ${hole.pegIndex + 1}`
                            })
                        ),
                        
                        // Selection Indicator
                        selectedBlock?.id === block.id && React.createElement('div', {
                            key: 'selection-indicator',
                            className: `absolute inset-0 border-2 border-dashed rounded-md pointer-events-none opacity-50 ${
                                isRotateMode ? 'border-green-300' : 'border-blue-300'
                            }`
                        }),

                        // Rotate Mode Indicator
                        selectedBlock?.id === block.id && isRotateMode && React.createElement('div', {
                            key: 'rotate-indicator',
                            className: "absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full pointer-events-none"
                        })
                    ])
                ),

                // Empty State
                blocks.length === 0 && !boardSvg && !pathSvg && React.createElement('div', {
                    key: 'empty-state',
                    className: "absolute inset-0 flex items-center justify-center"
                }, [
                    React.createElement('div', {
                        key: 'empty-content',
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
    ]);
};

// Export for use in other modules
window.Canvas = Canvas;