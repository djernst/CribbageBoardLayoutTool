// uiComponents.js - Reusable UI components
// Note: React hooks are imported in the main file, not here

// File upload component
const FileUpload = ({ label, onUpload, isLoaded }) => {
    const fileRef = React.useRef(null);
    
    return React.createElement('div', {}, [
        React.createElement('label', {
            key: 'label',
            className: "block text-sm font-medium mb-2"
        }, label),
        React.createElement('input', {
            key: 'input',
            type: "file",
            ref: fileRef,
            accept: ".svg",
            onChange: (e) => onUpload(e.target.files[0]),
            className: "hidden"
        }),
        React.createElement('button', {
            key: 'button',
            onClick: () => fileRef.current?.click(),
            className: "w-full flex items-center justify-center px-4 py-2 border-2 border-dashed border-gray-300 rounded-md hover:border-blue-400 transition-colors"
        }, [
            React.createElement(Icons.Upload, {
                key: 'icon',
                className: "mr-2",
                size: 16
            }),
            isLoaded ? `${label} Loaded` : `Upload ${label}`
        ])
    ]);
};

// Slider component
const Slider = ({ label, value, min, max, step, onChange, unit = "%", disabled = false }) => 
    React.createElement('div', {}, [
        React.createElement('label', {
            key: 'label',
            className: "block text-sm font-medium mb-2"
        }, `${label}: ${unit === "%" ? Math.round(value * 100) + unit : Math.round(value) + unit}`),
        React.createElement('input', {
            key: 'input',
            type: "range",
            min: min,
            max: max,
            step: step,
            value: value,
            onChange: (e) => onChange(parseFloat(e.target.value)),
            className: "w-full",
            disabled: disabled
        }),
        React.createElement('div', {
            key: 'range-labels',
            className: "flex justify-between text-xs text-gray-500 mt-1"
        }, [
            React.createElement('span', {
                key: 'min'
            }, unit === "%" ? (min * 100) + unit : min + unit),
            React.createElement('span', {
                key: 'max'
            }, unit === "%" ? (max * 100) + unit : max + unit)
        ])
    ]);

// Block item component
const BlockItem = ({ block, isSelected, onSelect, onRemove }) => 
    React.createElement('div', {
        className: `p-3 border rounded-md cursor-pointer transition-colors ${
            isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
        } ${block.overlapping ? 'border-red-500 bg-red-50' : ''}`,
        onClick: () => onSelect(block)
    }, [
        React.createElement('div', {
            key: 'content',
            className: "flex justify-between items-center"
        }, [
            React.createElement('div', {
                key: 'info',
                className: "flex-1 min-w-0 pr-2"
            }, [
                React.createElement('div', {
                    key: 'title-row',
                    className: "flex items-center"
                }, [
                    React.createElement('p', {
                        key: 'title',
                        className: "font-medium truncate"
                    }, block.id),
                    block.overlapping && React.createElement(Icons.AlertTriangle, {
                        key: 'warning',
                        size: 14,
                        className: "ml-2 text-red-500"
                    })
                ]),
                React.createElement('p', {
                    key: 'details',
                    className: "text-sm text-gray-600 truncate"
                }, `${block.pegsPerSubBlock} pegs × ${block.numPlayers} players = ${block.totalPegs} total`),
                React.createElement('p', {
                    key: 'rotation',
                    className: "text-xs text-gray-500 truncate"
                }, [
                    `Rotation: ${Math.round(block.rotation)}°`,
                    block.paddingAfter !== 0 && React.createElement('span', {
                        key: 'padding',
                        className: block.paddingAfter > 0 ? 'text-green-600' : 'text-orange-600'
                    }, ` • Padding: ${block.paddingAfter > 0 ? '+' : ''}${block.paddingAfter}px`)
                ]),
                block.overlapping && React.createElement('p', {
                    key: 'overlapping',
                    className: "text-xs text-red-600 truncate"
                }, `Overlapping with: ${block.overlappingWith.map(id => id.split('-')[1]).join(', ')}`)
            ]),
            React.createElement('button', {
                key: 'remove',
                onClick: (e) => {
                    e.stopPropagation();
                    onRemove(block.id);
                },
                className: "flex-shrink-0 w-6 h-6 flex items-center justify-center text-red-600 hover:text-red-800 hover:bg-red-100 rounded-full transition-colors ml-2",
                title: "Delete block"
            }, '×')
        ])
    ]);

// Export components
window.FileUpload = FileUpload;
window.Slider = Slider;
window.BlockItem = BlockItem;