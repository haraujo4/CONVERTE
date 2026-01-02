import React, { useState, useRef, useEffect } from 'react';
import { X, Maximize2, Minimize2, Minus } from 'lucide-react';
import { useWindow } from '../context/WindowContext';
import '../styles/WindowFrame.css';

const WindowFrame = ({ id, title, children, zIndex, minimized }) => {
    const { closeWindow, focusWindow, toggleMinimize } = useWindow();

    // Window State (Local to component, persistent while window is open)
    const [position, setPosition] = useState({ x: 100 + (Math.random() * 50), y: 50 + (Math.random() * 50) });
    const [size, setSize] = useState({ width: 800, height: 600 });
    const [isMaximized, setIsMaximized] = useState(false);

    // Drag & Resize State
    const [isDragging, setIsDragging] = useState(false);
    const [isResizing, setIsResizing] = useState(false);
    const [resizeDirection, setResizeDirection] = useState(null);
    const dragStart = useRef({ x: 0, y: 0 });
    const resizeStart = useRef({ x: 0, y: 0, width: 0, height: 0, posX: 0, posY: 0 });

    const prevPosition = useRef(position);
    const prevSize = useRef(size);

    const handleMouseDown = (e) => {
        if (isMaximized) return;
        focusWindow(id);
        setIsDragging(true);
        dragStart.current = {
            x: e.clientX - position.x,
            y: e.clientY - position.y
        };
    };

    const handleResizeStart = (e, direction) => {
        if (isMaximized) return;
        e.stopPropagation();
        focusWindow(id);
        setIsResizing(true);
        setResizeDirection(direction);
        resizeStart.current = {
            x: e.clientX,
            y: e.clientY,
            width: size.width,
            height: size.height,
            posX: position.x,
            posY: position.y
        };
    };

    const toggleMaximize = () => {
        focusWindow(id);
        if (isMaximized) {
            setPosition(prevPosition.current);
            setSize(prevSize.current);
        } else {
            prevPosition.current = position;
            prevSize.current = size;
            setPosition({ x: 0, y: 0 });
            setSize({ width: window.innerWidth, height: window.innerHeight - 48 }); // Subtract taskbar
        }
        setIsMaximized(!isMaximized);
    };

    useEffect(() => {
        const handleMouseMove = (e) => {
            if (isDragging) {
                setPosition({
                    x: e.clientX - dragStart.current.x,
                    y: e.clientY - dragStart.current.y
                });
            } else if (isResizing) {
                const deltaX = e.clientX - resizeStart.current.x;
                const deltaY = e.clientY - resizeStart.current.y;
                let newWidth = resizeStart.current.width;
                let newHeight = resizeStart.current.height;
                let newX = resizeStart.current.posX;
                let newY = resizeStart.current.posY;

                if (resizeDirection.includes('e')) newWidth = Math.max(300, resizeStart.current.width + deltaX);
                if (resizeDirection.includes('s')) newHeight = Math.max(200, resizeStart.current.height + deltaY);
                if (resizeDirection.includes('w')) {
                    const tentativeWidth = Math.max(300, resizeStart.current.width - deltaX);
                    if (tentativeWidth >= 300) {
                        newWidth = tentativeWidth;
                        newX = resizeStart.current.posX + deltaX;
                    }
                }
                if (resizeDirection.includes('n')) {
                    const tentativeHeight = Math.max(200, resizeStart.current.height - deltaY);
                    if (tentativeHeight >= 200) {
                        newHeight = tentativeHeight;
                        newY = resizeStart.current.posY + deltaY;
                    }
                }

                setSize({ width: newWidth, height: newHeight });
                setPosition({ x: newX, y: newY });
            }
        };

        const handleMouseUp = () => {
            setIsDragging(false);
            setIsResizing(false);
            setResizeDirection(null);
        };

        if (isDragging || isResizing) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
        }
        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging, isResizing, resizeDirection]);

    if (minimized) return null;

    return (
        <div
            className={`window ${isMaximized ? 'maximized' : ''}`}
            style={{
                zIndex,
                transform: isMaximized ? 'none' : `translate(${position.x}px, ${position.y}px)`,
                width: isMaximized ? '100%' : `${size.width}px`,
                height: isMaximized ? '100%' : `${size.height}px`,
            }}
            onMouseDown={() => focusWindow(id)}
        >
            <div className="window-header" onMouseDown={handleMouseDown} onDoubleClick={toggleMaximize}>
                <div className="window-title">{title}</div>
                <div className="window-controls">
                    <button className="control-btn" onClick={(e) => { e.stopPropagation(); toggleMinimize(id); }}>
                        <Minus size={14} />
                    </button>
                    <button className="control-btn" onClick={(e) => { e.stopPropagation(); toggleMaximize(); }}>
                        {isMaximized ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
                    </button>
                    <button className="control-btn close" onClick={(e) => { e.stopPropagation(); closeWindow(id); }}>
                        <X size={14} />
                    </button>
                </div>
            </div>
            <div className="window-content">
                {children}
            </div>

            {!isMaximized && (
                <>
                    <div className="resize-handle resize-n" onMouseDown={(e) => handleResizeStart(e, 'n')} />
                    <div className="resize-handle resize-s" onMouseDown={(e) => handleResizeStart(e, 's')} />
                    <div className="resize-handle resize-e" onMouseDown={(e) => handleResizeStart(e, 'e')} />
                    <div className="resize-handle resize-w" onMouseDown={(e) => handleResizeStart(e, 'w')} />
                    <div className="resize-handle resize-ne" onMouseDown={(e) => handleResizeStart(e, 'ne')} />
                    <div className="resize-handle resize-nw" onMouseDown={(e) => handleResizeStart(e, 'nw')} />
                    <div className="resize-handle resize-se" onMouseDown={(e) => handleResizeStart(e, 'se')} />
                    <div className="resize-handle resize-sw" onMouseDown={(e) => handleResizeStart(e, 'sw')} />
                </>
            )}
        </div>
    );
};

export default WindowFrame;
