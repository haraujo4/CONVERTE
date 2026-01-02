import React, { useState, useRef, useEffect } from 'react';
import { X, Maximize2, Minimize2, Minus } from 'lucide-react';

const Window = ({ id, title, children, onClose, onFocus, onMinimize, isActive, initialPosition = { x: 100, y: 50 }, zIndex, minimized }) => {
  const [position, setPosition] = useState(initialPosition);
  const [size, setSize] = useState({ width: 600, height: 400 });
  const [isMaximized, setIsMaximized] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeDirection, setResizeDirection] = useState(null);
  const dragStart = useRef({ x: 0, y: 0 });
  const resizeStart = useRef({ x: 0, y: 0, width: 600, height: 400 });

  // Store previous position and size to restore after un-maximizing
  const prevPosition = useRef(initialPosition);
  const prevSize = useRef({ width: 600, height: 400 });

  const handleMouseDown = (e) => {
    if (isMaximized) return; // Disable drag when maximized
    onFocus(id);
    setIsDragging(true);
    dragStart.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y
    };
  };

  const handleResizeStart = (e, direction) => {
    if (isMaximized) return;
    e.stopPropagation();
    onFocus(id);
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
    onFocus(id); // Focus on interaction
    if (isMaximized) {
      setPosition(prevPosition.current);
      setSize(prevSize.current);
    } else {
      prevPosition.current = position;
      prevSize.current = size;
      setPosition({ x: 0, y: 0 });
      setSize({ width: window.innerWidth, height: window.innerHeight });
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

        // Handle different resize directions
        if (resizeDirection.includes('e')) {
          newWidth = Math.max(300, resizeStart.current.width + deltaX);
        }
        if (resizeDirection.includes('s')) {
          newHeight = Math.max(200, resizeStart.current.height + deltaY);
        }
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

  return (
    <div
      className={`window ${isActive ? 'active' : ''} ${isMaximized ? 'maximized' : ''}`}
      style={{
        transform: isMaximized ? 'none' : `translate(${position.x}px, ${position.y}px)`,
        zIndex,
        top: isMaximized ? 0 : undefined,
        left: isMaximized ? 0 : undefined,
        width: isMaximized ? '100%' : `${size.width}px`,
        height: isMaximized ? '100%' : `${size.height}px`,
        display: minimized ? 'none' : 'flex'
      }}
      onMouseDown={() => onFocus(id)}
    >
      <div className="window-header" onMouseDown={handleMouseDown} onDoubleClick={toggleMaximize}>
        <div className="window-title">{title}</div>
        <div className="window-controls">
          <button className="control-btn" onClick={(e) => { e.stopPropagation(); onMinimize(id); }}>
            <Minus size={14} />
          </button>
          <button className="control-btn" onClick={(e) => { e.stopPropagation(); toggleMaximize(); }}>
            {isMaximized ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
          </button>
          <button className="control-btn close" onClick={(e) => { e.stopPropagation(); onClose(id); }}>
            <X size={14} />
          </button>
        </div>
      </div>
      <div className="window-content">
        {children}
      </div>

      {/* Resize Handles */}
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

      <style>{`
        .window {
          position: absolute;
          top: 0;
          left: 0;
          width: 600px;
          height: 400px;
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-window);
          box-shadow: 0 10px 30px rgba(0,0,0,0.5);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          transition: border-color 0.2s, box-shadow 0.2s, width 0.2s, height 0.2s, transform 0.1s;
        }
        .window.maximized {
            border-radius: 0;
            border: none;
        }
        .window.active {
          border-color: var(--color-primary);
          box-shadow: 0 20px 50px rgba(0,0,0,0.6);
          z-index: 100;
        }
        .window-header {
          height: 40px;
          background: var(--bg-surface);
          border-bottom: 1px solid var(--border-color);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 1rem;
          cursor: grab;
          user-select: none;
        }
        .window.maximized .window-header {
            cursor: default;
        }
        .window.active .window-header {
            background: linear-gradient(to right, rgba(37, 99, 235, 0.1), transparent);
        }
        .window-header:active {
          cursor: grabbing;
        }
        .window-title {
          font-weight: 600;
          font-size: 0.9rem;
          color: var(--text-primary);
        }
        .window-controls {
          display: flex;
          gap: 0.5rem;
        }
        .control-btn {
          border: none;
          background: transparent;
          color: var(--text-secondary);
          cursor: pointer;
          padding: 4px;
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .control-btn:hover {
          background: rgba(255,255,255,0.1);
          color: var(--text-primary);
        }
        .control-btn.close:hover {
          background: var(--color-error);
          color: white;
        }
        .window-content {
          flex: 1;
          overflow: auto;
          padding: 1rem;
          position: relative;
        }

        /* Resize Handles */
        .resize-handle {
          position: absolute;
          z-index: 10;
        }
        .resize-n, .resize-s {
          width: 100%;
          height: 6px;
          cursor: ns-resize;
        }
        .resize-e, .resize-w {
          width: 6px;
          height: 100%;
          cursor: ew-resize;
        }
        .resize-n {
          top: 0;
          left: 0;
        }
        .resize-s {
          bottom: 0;
          left: 0;
        }
        .resize-e {
          top: 0;
          right: 0;
        }
        .resize-w {
          top: 0;
          left: 0;
        }
        .resize-ne, .resize-nw, .resize-se, .resize-sw {
          width: 12px;
          height: 12px;
        }
        .resize-ne {
          top: 0;
          right: 0;
          cursor: nesw-resize;
        }
        .resize-nw {
          top: 0;
          left: 0;
          cursor: nwse-resize;
        }
        .resize-se {
          bottom: 0;
          right: 0;
          cursor: nwse-resize;
        }
        .resize-sw {
          bottom: 0;
          left: 0;
          cursor: nesw-resize;
        }
      `}</style>
    </div>
  );
};

export default Window;
