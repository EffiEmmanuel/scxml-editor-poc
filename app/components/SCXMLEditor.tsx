// src/components/SCXMLEditor.tsx
"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import ReactFlow, {
  type Node,
  addEdge,
  type Connection,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  MiniMap,
  type NodeTypes,
  Edge,
} from "reactflow";
import "reactflow/dist/style.css";
import {
  scxmlToReactFlow,
  validateScxmlContent,
  createSampleSCXML,
} from "../utils/scxmlParser";
import StateNode from "./StateNode";

const nodeTypes: NodeTypes = {
  state: StateNode,
  group: StateNode, // Use the same component for both regular and group nodes
};

interface SCXMLEditorProps {
  initialSCXML?: string;
}

export default function SCXMLEditor({ initialSCXML }: SCXMLEditorProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [scxmlContent, setScxmlContent] = useState(initialSCXML || "");
  const [isEditing, setIsEditing] = useState(false);
  const [editableScxml, setEditableScxml] = useState(scxmlContent);
  const [parseError, setParseError] = useState<string | null>(null);
  const [debugInfo, setDebugInfo] = useState<string | null>(null);
  const [reactFlowKey, setReactFlowKey] = useState(0); // Force re-render key
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // Initialize nodes and edges from the initial SCXML string
  useEffect(() => {
    if (initialSCXML) {
      const loadInitialSCXML = async () => {
        try {
          console.log("Loading initial SCXML:", initialSCXML);

          // Validate first
          const validation = validateScxmlContent(initialSCXML);
          if (!validation.isValid) {
            throw new Error(`Validation failed: ${validation.error}`);
          }

          const { nodes: parsedNodes, edges: parsedEdges } =
            await scxmlToReactFlow(initialSCXML);
          setNodes(parsedNodes);
          setEdges(parsedEdges);
          setScxmlContent(initialSCXML);
          setEditableScxml(initialSCXML);
          setParseError(null);
          setDebugInfo(
            `Successfully loaded ${parsedNodes.length} nodes and ${parsedEdges.length} edges`
          );
        } catch (error) {
          console.error("Failed to parse initial SCXML:", error);
          const errorMessage =
            error instanceof Error ? error.message : "Unknown error";
          setParseError("Failed to parse initial SCXML: " + errorMessage);
          setDebugInfo(`Error details: ${errorMessage}`);
        }
      };
      loadInitialSCXML();
    }
  }, [initialSCXML, setNodes, setEdges]);

  const syncFromCode = useCallback(async () => {
    try {
      console.log("Syncing from code. Content length:", editableScxml.length);
      console.log("Content preview:", editableScxml.substring(0, 200) + "...");

      // Clear existing nodes and edges first
      setNodes([]);
      setEdges([]);

      // Validate before parsing
      const validation = validateScxmlContent(editableScxml);
      if (!validation.isValid) {
        throw new Error(`Validation failed: ${validation.error}`);
      }

      setDebugInfo("Validation passed, parsing XML...");

      const { nodes: parsedNodes, edges: parsedEdges } = await scxmlToReactFlow(
        editableScxml
      );

      console.log(
        "Parsing successful:",
        parsedNodes.length,
        "nodes,",
        parsedEdges.length,
        "edges"
      );

      // Set new nodes and edges
      setNodes(parsedNodes);
      setEdges(parsedEdges);
      setScxmlContent(editableScxml);
      setParseError(null);
      setIsEditing(false);
      setReactFlowKey((prev) => prev + 1); // Force ReactFlow re-render
      setDebugInfo(
        `Successfully parsed ${parsedNodes.length} nodes and ${parsedEdges.length} edges`
      );
    } catch (error) {
      console.error("Sync error:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Invalid SCXML format. Please check your XML syntax.";
      setParseError(errorMessage);
      setDebugInfo(`Sync failed: ${errorMessage}`);
    }
  }, [editableScxml, setNodes, setEdges]);

  const importSCXML = async (file: File) => {
    console.log("Importing file:", file.name, "Size:", file.size);

    const reader = new FileReader();
    reader.onload = async (e) => {
      const content = e.target?.result as string;
      if (!content) {
        setParseError("Failed to read file content");
        return;
      }

      console.log("File content loaded, length:", content.length);
      console.log("Content preview:", content.substring(0, 200) + "...");

      try {
        // Clear existing data first
        setNodes([]);
        setEdges([]);

        // Validate before parsing
        const validation = validateScxmlContent(content);
        if (!validation.isValid) {
          throw new Error(`File validation failed: ${validation.error}`);
        }

        setDebugInfo("File validation passed, parsing...");

        const { nodes: parsedNodes, edges: parsedEdges } =
          await scxmlToReactFlow(content);

        console.log(
          "File parsing successful:",
          parsedNodes.length,
          "nodes,",
          parsedEdges.length,
          "edges"
        );

        setNodes(parsedNodes);
        setEdges(parsedEdges);
        setEditableScxml(content);
        setScxmlContent(content);
        setParseError(null);
        setReactFlowKey((prev) => prev + 1); // Force ReactFlow re-render
        setDebugInfo(
          `Successfully imported ${parsedNodes.length} nodes and ${parsedEdges.length} edges from file`
        );
      } catch (error) {
        console.error("Import error:", error);
        const errorMessage =
          error instanceof Error ? error.message : "Failed to import file";
        setParseError(errorMessage);
        setDebugInfo(`Import failed: ${errorMessage}`);
      }
    };

    reader.onerror = () => {
      setParseError("Failed to read the selected file");
      setDebugInfo("File read error occurred");
    };

    reader.readAsText(file);
  };

  const loadSampleSCXML = useCallback(async () => {
    const sampleXML = createSampleSCXML();
    setEditableScxml(sampleXML);
    setDebugInfo("Sample SCXML loaded, auto-syncing...");

    // Auto-sync the sample
    try {
      // Clear existing first
      setNodes([]);
      setEdges([]);

      const { nodes: parsedNodes, edges: parsedEdges } = await scxmlToReactFlow(
        sampleXML
      );
      setNodes(parsedNodes);
      setEdges(parsedEdges);
      setScxmlContent(sampleXML);
      setParseError(null);
      setReactFlowKey((prev) => prev + 1);
      setDebugInfo(
        `Sample loaded: ${parsedNodes.length} nodes, ${parsedEdges.length} edges`
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to load sample";
      setParseError(errorMessage);
      setDebugInfo(`Sample load failed: ${errorMessage}`);
    }
  }, [setNodes, setEdges]);

  const clearAll = useCallback(() => {
    setNodes([]);
    setEdges([]);
    setEditableScxml("");
    setScxmlContent("");
    setParseError(null);
    setDebugInfo("Cleared all content");
    setReactFlowKey((prev) => prev + 1); // Force ReactFlow re-render
  }, [setNodes, setEdges]);

  const handleScxmlChange = useCallback((value: string) => {
    setEditableScxml(value);
    setParseError(null);
    setDebugInfo(null);
  }, []);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNodeId(node.id);
  }, []);

  const updateSelectedNode = useCallback(
    (updates: Partial<Node["data"]>) => {
      if (!selectedNodeId) return;
      setNodes((prev) =>
        prev.map((n) =>
          n.id === selectedNodeId
            ? { ...n, data: { ...n.data, ...updates } }
            : n
        )
      );
    },
    [selectedNodeId, setNodes]
  );

  return (
    <div className="h-screen flex flex-col">
      <div className="bg-gray-100 border-b p-4 flex flex-col gap-2">
        <div className="flex gap-2 items-center flex-wrap">
          <input
            type="file"
            id="file-input"
            accept=".scxml,.xml"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) importSCXML(file);
            }}
            className="hidden"
          />
          <label
            htmlFor="file-input"
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded cursor-pointer text-sm"
          >
            Import SCXML File
          </label>
          <button
            onClick={syncFromCode}
            className="px-4 text-sm py-2 bg-indigo-500 text-white rounded hover:bg-indigo-600"
          >
            Sync from Code
          </button>
          <button
            onClick={loadSampleSCXML}
            className="px-4 text-sm py-2 bg-green-500 text-white rounded hover:bg-green-600"
          >
            Load Sample SCXML
          </button>
          <button
            onClick={clearAll}
            className="px-4 text-sm py-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Clear All
          </button>
        </div>

        {parseError && (
          <div
            className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative"
            role="alert"
          >
            <strong className="font-bold">Parse Error: </strong>
            <span className="block sm:inline">{parseError}</span>
          </div>
        )}

        {debugInfo && (
          <div
            className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded relative"
            role="alert"
          >
            <strong className="font-bold">Debug Info: </strong>
            <span className="block sm:inline">{debugInfo}</span>
            <div className="text-xs mt-1">
              Current: {nodes.length} nodes, {edges.length} edges
            </div>
          </div>
        )}
      </div>

      <div className="flex lg:flex-row flex-col flex-1">
        <div className="flex lg:w-1/3 flex-col">
          <div className="h-full bg-gray-900 text-green-400 p-4 font-mono text-sm overflow-auto">
            <h3 className="text-white font-semibold mb-2">SCXML Code Editor</h3>
            <textarea
              value={editableScxml}
              onChange={(e) => handleScxmlChange(e.target.value)}
              className="w-full h-full bg-gray-800 text-green-400 p-2 font-mono text-sm border border-gray-600 rounded resize-none"
              placeholder="Edit your SCXML code here..."
            />
          </div>
        </div>

        <div className="flex lg:w-2/3 flex-1">
          <ReactFlow
            key={reactFlowKey}
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes}
            fitView
            selectNodesOnDrag={false}
            nodesDraggable={true}
            nodesConnectable={true}
            elementsSelectable={true}
            panOnDrag={true}
            zoomOnScroll={true}
            preventScrolling={false}
            minZoom={0.1}
            maxZoom={2}
            defaultEdgeOptions={{
              animated: false,
              type: "straight",
              style: { strokeWidth: 2, stroke: "#9ca3af" },
            }}
            elevateEdgesOnSelect
            elevateNodesOnSelect
          >
            <Controls />
            <Background />
            <MiniMap
              nodeStrokeColor={(n) =>
                n.type === "group" ? "#9333ea" : "#3b82f6"
              }
              nodeColor={(n) => (n.type === "group" ? "#ddd6fe" : "#dbeafe")}
            />
          </ReactFlow>
        </div>
      </div>

      {/* Properties Modal - top right */}
      {selectedNodeId && (
        <div className="fixed top-4 right-4 bg-white shadow-lg border rounded p-3 w-72 z-50">
          <div className="flex justify-between items-center mb-2">
            <h4 className="font-semibold text-sm">State Properties</h4>
            <button
              className="text-xs text-gray-500 hover:text-gray-700"
              onClick={() => setSelectedNodeId(null)}
            >
              Close
            </button>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-gray-600 mb-1">Name</label>
              <input
                className="w-full border rounded px-2 py-1 text-sm"
                value={
                  (nodes.find((n) => n.id === selectedNodeId)?.data
                    ?.label as string) || ""
                }
                onChange={(e) => updateSelectedNode({ label: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">
                <input
                  type="checkbox"
                  checked={
                    nodes.find((n) => n.id === selectedNodeId)?.data
                      ?.isInitial || false
                  }
                  onChange={(e) =>
                    updateSelectedNode({ isInitial: e.target.checked })
                  }
                  className="mr-2"
                />
                Initial State
              </label>
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">
                <input
                  type="checkbox"
                  checked={
                    nodes.find((n) => n.id === selectedNodeId)?.data?.isFinal ||
                    false
                  }
                  onChange={(e) =>
                    updateSelectedNode({ isFinal: e.target.checked })
                  }
                  className="mr-2"
                />
                Final State
              </label>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
