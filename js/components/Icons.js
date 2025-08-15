// Icons.js - Icon component definitions
const Icons = {
    Upload: ({ size = 16, className = "" }) => (
        React.createElement('svg', {
            className: `lucide ${className}`,
            width: size,
            height: size,
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: "currentColor",
            strokeWidth: "2"
        }, [
            React.createElement('path', { 
                key: 'path1',
                d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"
            }),
            React.createElement('polyline', { 
                key: 'polyline1',
                points: "7,10 12,15 17,10"
            }),
            React.createElement('line', { 
                key: 'line1',
                x1: "12", x2: "12", y1: "15", y2: "3"
            })
        ])
    ),

    Settings: ({ size = 16, className = "" }) => (
        React.createElement('svg', {
            className: `lucide ${className}`,
            width: size,
            height: size,
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: "currentColor",
            strokeWidth: "2"
        }, [
            React.createElement('circle', { 
                key: 'circle1',
                cx: "12", cy: "12", r: "3"
            }),
            React.createElement('path', { 
                key: 'path1',
                d: "M12 1v6m0 6v6"
            }),
            React.createElement('path', { 
                key: 'path2',
                d: "m15.5 7.5 3 3m-6 6 3 3"
            }),
            React.createElement('path', { 
                key: 'path3',
                d: "m8.5 7.5-3 3m6 6-3 3"
            })
        ])
    ),

    Info: ({ size = 16, className = "" }) => (
        React.createElement('svg', {
            className: `lucide ${className}`,
            width: size,
            height: size,
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: "currentColor",
            strokeWidth: "2"
        }, [
            React.createElement('circle', { 
                key: 'circle1',
                cx: "12", cy: "12", r: "10"
            }),
            React.createElement('path', { 
                key: 'path1',
                d: "M12 16v-4"
            }),
            React.createElement('path', { 
                key: 'path2',
                d: "M12 8h.01"
            })
        ])
    ),

    RotateCw: ({ size = 16, className = "" }) => (
        React.createElement('svg', {
            className: `lucide ${className}`,
            width: size,
            height: size,
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: "currentColor",
            strokeWidth: "2"
        }, [
            React.createElement('path', { 
                key: 'path1',
                d: "M21 2v6h-6"
            }),
            React.createElement('path', { 
                key: 'path2',
                d: "M3 12a9 9 0 0 1 15-6.7L21 8"
            }),
            React.createElement('path', { 
                key: 'path3',
                d: "M3 12a9 9 0 0 0 15 6.7"
            })
        ])
    ),

    RotateCcw: ({ size = 16, className = "" }) => (
        React.createElement('svg', {
            className: `lucide ${className}`,
            width: size,
            height: size,
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: "currentColor",
            strokeWidth: "2"
        }, [
            React.createElement('path', { 
                key: 'path1',
                d: "M3 2v6h6"
            }),
            React.createElement('path', { 
                key: 'path2',
                d: "M21 12a9 9 0 0 0-15-6.7L3 8"
            }),
            React.createElement('path', { 
                key: 'path3',
                d: "M21 12a9 9 0 0 1-15 6.7"
            })
        ])
    ),

    AlertTriangle: ({ size = 16, className = "" }) => (
        React.createElement('svg', {
            className: `lucide ${className}`,
            width: size,
            height: size,
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: "currentColor",
            strokeWidth: "2"
        }, [
            React.createElement('path', { 
                key: 'path1',
                d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"
            }),
            React.createElement('path', { 
                key: 'path2',
                d: "M12 9v4"
            }),
            React.createElement('path', { 
                key: 'path3',
                d: "M12 17h.01"
            })
        ])
    ),

    Grid: ({ size = 16, className = "" }) => (
        React.createElement('svg', {
            className: `lucide ${className}`,
            width: size,
            height: size,
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: "currentColor",
            strokeWidth: "2"
        }, [
            React.createElement('rect', { 
                key: 'rect1',
                width: "18", height: "18", x: "3", y: "3", rx: "2"
            }),
            React.createElement('path', { 
                key: 'path1',
                d: "M9 3v18"
            }),
            React.createElement('path', { 
                key: 'path2',
                d: "M15 3v18"
            }),
            React.createElement('path', { 
                key: 'path3',
                d: "M3 9h18"
            }),
            React.createElement('path', { 
                key: 'path4',
                d: "M3 15h18"
            })
        ])
    ),

    Zap: ({ size = 16, className = "" }) => (
        React.createElement('svg', {
            className: `lucide ${className}`,
            width: size,
            height: size,
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: "currentColor",
            strokeWidth: "2"
        }, [
            React.createElement('polygon', { 
                key: 'polygon1',
                points: "13,2 3,14 12,14 11,22 21,10 12,10"
            })
        ])
    )
};

// Export for use in other modules
window.Icons = Icons;