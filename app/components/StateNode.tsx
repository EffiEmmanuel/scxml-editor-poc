import React, { memo } from "react";
import { Handle, Position, NodeProps } from "reactflow";

interface StateNodeData {
  label: string;
  parentTitle?: string;
  isNested?: boolean;
  hasChildren?: boolean;
  isInitial?: boolean;
  isFinal?: boolean;
}

const StateNode = memo(({ data, selected }: NodeProps<StateNodeData>) => {
  const { label, parentTitle, isNested, hasChildren, isInitial, isFinal } =
    data;

  // Don't render handles for group nodes (parent containers)
  const showHandles = !hasChildren;

  return (
    <div
      className={`
        relative min-w-[120px] min-h-[60px] px-4 py-3 rounded-lg border-2 
        bg-white shadow-lg transition-all duration-200 
        ${
          selected
            ? "border-blue-500 shadow-xl"
            : "border-gray-300 hover:border-gray-400"
        }
        ${isNested ? "bg-blue-50 border-blue-300" : ""}
        ${
          hasChildren
            ? "bg-purple-50 border-purple-400 font-bold text-purple-800"
            : ""
        }
      `}
      style={{
        minWidth: hasChildren ? "200px" : "120px",
        minHeight: hasChildren ? "100px" : "60px",
      }}
    >
      {/* Only show handles for leaf nodes (non-group nodes) */}
      {showHandles && (
        <>
          {/* Right Handle - for outgoing connections (left to right) */}
          <Handle
            type="source"
            position={Position.Right}
            id="right-source"
            className="w-3 h-3 bg-green-500 border-2 border-white hover:bg-green-600"
            style={{ right: -6, top: "50%" }}
          />

          {/* Bottom Handle - for outgoing connections (top to bottom) */}
          <Handle
            type="source"
            position={Position.Bottom}
            id="bottom-source"
            className="w-3 h-3 bg-green-500 border-2 border-white hover:bg-green-600"
            style={{ bottom: -6, left: "50%" }}
          />

          {/* Left Handle - for incoming connections (right to left) */}
          <Handle
            type="target"
            position={Position.Left}
            id="left-target"
            className="w-3 h-3 bg-blue-500 border-2 border-white hover:bg-blue-600"
            style={{ left: -6, top: "50%" }}
          />

          {/* Top Handle - for incoming connections (bottom to top) */}
          <Handle
            type="target"
            position={Position.Top}
            id="top-target"
            className="w-3 h-3 bg-blue-500 border-2 border-white hover:bg-blue-600"
            style={{ top: -6, left: "50%" }}
          />
        </>
      )}

      <div className="text-center h-auto">
        {/* Show parent context for nested states */}
        {isNested && parentTitle && (
          <div className="text-xs text-gray-500 mb-1 font-medium">
            {parentTitle}
          </div>
        )}

        {/* Main label */}
        <div
          className={`font-semibold ${
            hasChildren
              ? "text-purple-700"
              : isNested
              ? "text-blue-700"
              : "text-gray-800"
          }`}
        >
          {label}
        </div>

        {isNested && !hasChildren && (
          <div className="text-xs text-blue-500 mt-1">Nested State</div>
        )}
      </div>

      {/* Visual indicators for state types */}
      {hasChildren && (
        <div className="absolute top-2 right-2 w-3 h-3 bg-purple-400 rounded-full"></div>
      )}

      {isNested && (
        <div className="absolute top-2 left-2 w-3 h-3 bg-blue-400 rounded-full"></div>
      )}

      {/* Initial state indicator */}
      {isInitial && (
        <div className="absolute -left-2 top-1/2 transform -translate-y-1/2 w-2 h-2 bg-black rounded-full"></div>
      )}

      {/* Final state indicator */}
      {isFinal && (
        <div className="absolute -right-2 top-1/2 transform -translate-y-1/2 w-2 h-2 bg-black rounded-full"></div>
      )}
    </div>
  );
});

StateNode.displayName = "StateNode";

export default StateNode;
