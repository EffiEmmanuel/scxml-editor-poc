// src/utils/scxmlParser.ts
import { Node, Edge, Position } from "reactflow";
import { parseStringPromise } from "xml2js";

// Define the shape of the SCXML data after parsing
interface ScxmlTransition {
  $: {
    event?: string;
    target: string;
  };
}

interface ScxmlState {
  id: boolean;
  $: {
    id: string;
    "visual-x"?: string;
    "visual-y"?: string;
  };
  transition?: ScxmlTransition | ScxmlTransition[];
  state?: ScxmlState | ScxmlState[];
}

interface ScxmlDoc {
  scxml: {
    state?: ScxmlState | ScxmlState[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    $?: any; // Allow for additional attributes on the scxml root
  };
}

export async function scxmlToReactFlow(
  xmlString: string
): Promise<{ nodes: Node[]; edges: Edge[] }> {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  // Add detailed logging for debugging
  console.log("Input XML string:", xmlString);
  console.log("XML string length:", xmlString.length);
  console.log("XML string trimmed:", xmlString.trim());

  if (!xmlString || xmlString.trim().length === 0) {
    throw new Error("Empty SCXML content provided");
  }

  try {
    // Parse with more lenient options
    const parsed: ScxmlDoc = await parseStringPromise(xmlString.trim(), {
      explicitArray: false,
      mergeAttrs: false, // Keep attributes separate from content
      trim: true,
      normalize: true,
      normalizeTags: true,
      explicitRoot: true,
    });

    console.log("Parsed XML structure:", JSON.stringify(parsed, null, 2));

    // Check if we have a valid SCXML structure
    if (!parsed || typeof parsed !== "object") {
      throw new Error("Invalid XML structure - parsed result is not an object");
    }

    if (!parsed.scxml) {
      throw new Error(
        "Missing root 'scxml' element. Expected <scxml>...</scxml>"
      );
    }

    console.log("SCXML root found:", parsed.scxml);

    const processStates = (
      states: ScxmlState | ScxmlState[] | undefined,
      parentId: string | null = null,
      depth: number = 0
    ) => {
      console.log(`Processing states at depth ${depth}:`, states);

      if (!states) {
        console.log("No states to process");
        return;
      }

      const statesArray = Array.isArray(states) ? states : [states];
      console.log(`Processing ${statesArray.length} states`);

      statesArray.forEach((state, index) => {
        console.log(`Processing state ${index}:`, state);

        // More robust validation
        if (!state) {
          console.warn(`State at index ${index} is null/undefined, skipping`);
          return;
        }

        if (typeof state !== "object") {
          console.warn(
            `State at index ${index} is not an object:`,
            typeof state
          );
          return;
        }

        // Handle different attribute structures
        let stateAttrs = state.$;
        if (!stateAttrs && typeof state.id === "string") {
          // Sometimes attributes might be merged into the main object
          // Only copy string keys, avoid booleans or duplicate 'id'
          const { id, $, ...rest } = state;
          stateAttrs = { id, ...rest };
        }

        if (
          !stateAttrs ||
          typeof stateAttrs.id !== "string" ||
          !stateAttrs.id.trim()
        ) {
          console.error(`State missing id attribute:`, state);
          throw new Error(
            `SCXML state element at index ${index} is missing an 'id' attribute. Full state: ${JSON.stringify(
              state
            )}`
          );
        }

        const id = stateAttrs.id;

        // Position states like the original VS Code extension
        let x, y;
        if (stateAttrs["visual-x"] && stateAttrs["visual-y"]) {
          x = parseFloat(stateAttrs["visual-x"]);
          y = parseFloat(stateAttrs["visual-y"]);
        } else if (parentId) {
          // Position child states vertically within parent container
          const childIndex = nodes.filter(
            (n) => n.parentNode === parentId
          ).length;
          x = 50 + (childIndex % 2) * 150; // 2 columns
          y = 80 + Math.floor(childIndex / 2) * 80; // Stack rows
        } else {
          // Position root states in a clean horizontal line
          const rootIndex = nodes.filter((n) => !n.parentNode).length;
          x = 50 + rootIndex * 300; // Horizontal spacing
          y = 200; // All root states on same Y level
        }

        console.log(`Creating node for state: ${id} at position (${x}, ${y})`);
        console.log(
          `Node type: ${state.state ? "group" : "state"}, parentId: ${parentId}`
        );

        const node: Node = {
          id,
          data: {
            label: id,
            parentTitle: parentId ? `${parentId}.${id}` : id,
            isNested: !!parentId,
            hasChildren: !!state.state,
          },
          position: { x, y },
          type: state.state ? "group" : "state",
          parentNode: parentId || undefined,
          extent: parentId ? "parent" : undefined,
        };

        // Check if this state has child states (compound state)
        if (state.state) {
          node.style = {
            width: 400,
            height: 300,
            backgroundColor: "rgba(240, 248, 255, 0.9)",
            border: "2px solid #4299e1",
            borderRadius: "12px",
            padding: "30px",
          };
          // Add a title for compound states
          node.data.label = `${id} (Container)`;
        }

        nodes.push(node);

        // Process child states BEFORE processing transitions
        if (state.state) {
          console.log(`Processing child states for ${id}`);
          processStates(state.state, id, depth + 1);
        }

        // Process transitions AFTER child states are added
        if (state.transition) {
          const transitionsArray = Array.isArray(state.transition)
            ? state.transition
            : [state.transition];

          console.log(
            `Processing ${transitionsArray.length} transitions for state ${id}`
          );

          transitionsArray.forEach((transition, transIndex) => {
            console.log(
              `Processing transition ${transIndex} for state ${id}:`,
              transition
            );

            if (!transition || !transition.$ || !transition.$.target) {
              console.warn(
                `Transition ${transIndex} in state ${id} is missing a 'target' attribute and will be skipped. Transition:`,
                transition
              );
              return;
            }

            const edgeId = `e-${id}-${transition.$.target}-${transIndex}`;
            console.log(`Creating edge: ${edgeId}`);

            edges.push({
              id: edgeId,
              source: id,
              target: transition.$.target,
              label: transition.$.event || "",
              animated: true,
            });
          });
        }

        // Note: do NOT recurse again here; children were already processed above
      });
    };

    const scxmlRoot = parsed.scxml;
    console.log("Starting to process states from root");

    if (scxmlRoot.state) {
      processStates(scxmlRoot.state);
    } else {
      console.warn("No states found in SCXML root");
      // Don't throw an error here, just return empty arrays
      console.log("Returning empty nodes and edges arrays");
    }

    console.log(`Final result: ${nodes.length} nodes, ${edges.length} edges`);
  } catch (error) {
    console.error("Detailed parsing error:", error);
    console.error(
      "Error stack:",
      error instanceof Error ? error.stack : "No stack available"
    );

    // Provide more specific error messages
    if (error instanceof Error) {
      if (error.message.includes("Non-whitespace before first tag")) {
        throw new Error(
          "Invalid XML: Content found before the opening tag. Make sure your SCXML starts with <?xml or <scxml>"
        );
      } else if (error.message.includes("Unexpected end of input")) {
        throw new Error("Invalid XML: Incomplete or truncated XML content");
      } else if (error.message.includes("Unmatched closing tag")) {
        throw new Error("Invalid XML: Mismatched opening/closing tags");
      } else {
        throw new Error(`XML Parsing Error: ${error.message}`);
      }
    } else {
      throw new Error("Unknown parsing error occurred");
    }
  }

  return { nodes, edges };
}

// Helper function to validate SCXML content before parsing
export function validateScxmlContent(xmlString: string): {
  isValid: boolean;
  error?: string;
} {
  const trimmed = xmlString.trim();

  if (!trimmed) {
    return { isValid: false, error: "Empty content" };
  }

  if (!trimmed.startsWith("<")) {
    return { isValid: false, error: "Content doesn't start with XML tag" };
  }

  if (!trimmed.includes("<scxml")) {
    return { isValid: false, error: "Missing <scxml> root element" };
  }

  if (!trimmed.includes("</scxml>")) {
    return { isValid: false, error: "Missing closing </scxml> tag" };
  }

  return { isValid: true };
}

// Helper function to create a sample SCXML for testing
export function createSampleSCXML(): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<scxml xmlns="http://www.w3.org/2005/07/scxml" xmlns:viz="http://phrogz.net/visual-scxml" version="1.0" datamodel="ecmascript" name="SampleStateMachine" initial="MainState">
  <state id="MainState" viz:xywh="50 50 300 200">
    <state id="SubState1" viz:xywh="70 90 120 60">
      <transition target="SubState2" event="next" />
    </state>
    <state id="SubState2" viz:xywh="70 160 120 60">
      <transition target="SubState1" event="back" />
    </state>
    <transition target="OtherState" event="exit" />
  </state>
  <state id="OtherState" viz:xywh="400 50 200 150">
    <state id="DeepState" viz:xywh="420 80 160 100">
      <state id="DeepestState" viz:xywh="440 100 120 60">
        <transition target="DeepState" event="up" />
      </state>
      <transition target="DeepestState" event="down" />
    </state>
  </state>
</scxml>`;
}
