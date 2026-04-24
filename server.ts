import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import cors from "cors";

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;
  const isProduction = process.env.NODE_ENV === "production";

  app.use(cors());
  app.use(express.json());

  // API Routes
  app.post("/bfhl", (req, res) => {
    const { data } = req.body;

    if (!Array.isArray(data)) {
      return res.status(400).json({ error: "Invalid input format. Expected 'data' array." });
    }

    const user_id = "sarveshvarnr_25022006";
    const email_id = "sr1975@srmist.edu.in";
    const college_roll_number = "RA2311003020274";

    const invalid_entries: string[] = [];
    const duplicate_edges: string[] = [];
    const processed_edges: { from: string; to: string; original: string }[] = [];
    const seen_edges = new Set<string>();
    const child_to_parent = new Map<string, string>();
    const all_nodes = new Set<string>();

    // 1. Validation and Edge Filtering
    for (const entry of data) {
      if (typeof entry !== "string") {
        invalid_entries.push(String(entry));
        continue;
      }

      const trimmed = entry.trim();
      const match = trimmed.match(/^([A-Z])->([A-Z])$/);

      if (!match) {
        invalid_entries.push(trimmed);
        continue;
      }

      const [_, from, to] = match;

      if (from === to) {
        invalid_entries.push(trimmed);
        continue;
      }

      const edgeKey = `${from}->${to}`;
      if (seen_edges.has(edgeKey)) {
        duplicate_edges.push(edgeKey);
        continue;
      }

      seen_edges.add(edgeKey);

      // Diamond / multi-parent case: first encountered parent wins
      if (child_to_parent.has(to)) {
        // Subsequent parent edges for that child are silently discarded
        continue;
      }

      child_to_parent.set(to, from);
      processed_edges.push({ from, to, original: trimmed });
      all_nodes.add(from);
      all_nodes.add(to);
    }

    // 2. Graph Construction
    const adj = new Map<string, string[]>();
    const nodesInEdges = new Set<string>();
    for (const edge of processed_edges) {
      if (!adj.has(edge.from)) adj.set(edge.from, []);
      adj.get(edge.from)!.push(edge.to);
      nodesInEdges.add(edge.from);
      nodesInEdges.add(edge.to);
    }

    // 3. Hierarchy Processing
    const hierarchies: any[] = [];
    const visitedGlobal = new Set<string>();

    // Helper: Build nested tree Object
    const buildTree = (curr: string, visitedLocal: Set<string>): { tree: any; depth: number } => {
      const result: any = {};
      let maxChildDepth = 0;

      const children = adj.get(curr) || [];
      for (const child of children) {
        const { tree, depth } = buildTree(child, visitedLocal);
        result[child] = tree;
        maxChildDepth = Math.max(maxChildDepth, depth);
      }

      return { tree: result, depth: maxChildDepth + 1 };
    };

    // Helper: Detect Cycle
    const hasCycle = (startNode: string): { nodes: string[]; isCyclic: boolean } => {
      const visited = new Set<string>();
      const recStack = new Set<string>();
      const componentNodes: string[] = [];

      const dfs = (curr: string): boolean => {
        visited.add(curr);
        recStack.add(curr);
        componentNodes.push(curr);

        const children = adj.get(curr) || [];
        for (const child of children) {
          if (!visited.has(child)) {
            if (dfs(child)) return true;
          } else if (recStack.has(child)) {
            return true;
          }
        }

        recStack.delete(curr);
        return false;
      };

      const isCyclic = dfs(startNode);
      return { nodes: componentNodes, isCyclic };
    };

    // Determine Groups and Roots
    // Roots are nodes with in-degree 0 in the processed edges
    const inDegree = new Map<string, number>();
    for (const node of all_nodes) inDegree.set(node, 0);
    for (const edge of processed_edges) {
      inDegree.set(edge.to, (inDegree.get(edge.to) || 0) + 1);
    }

    const roots = Array.from(all_nodes).filter(node => inDegree.get(node) === 0).sort();

    // Process trees starting from global roots
    for (const root of roots) {
      const { isCyclic, nodes } = hasCycle(root);
      const hierarchy: any = { root };

      if (isCyclic) {
        hierarchy.tree = {};
        hierarchy.has_cycle = true;
      } else {
        const { tree, depth } = buildTree(root, new Set());
        hierarchy.tree = { [root]: tree };
        hierarchy.depth = depth;
      }

      hierarchies.push(hierarchy);
      nodes.forEach(n => visitedGlobal.add(n));
    }

    // Handle Pure Cycles (nodes not reached by any root)
    const remainingNodes = Array.from(all_nodes).filter(n => !visitedGlobal.has(n)).sort();
    if (remainingNodes.length > 0) {
      // Group remaining nodes into connected components
      // For each such component, pick min node
      const tempVisited = new Set<string>();
      const undirectedAdj = new Map<string, string[]>();
      for (const edge of processed_edges) {
        if (!undirectedAdj.has(edge.from)) undirectedAdj.set(edge.from, []);
        if (!undirectedAdj.has(edge.to)) undirectedAdj.set(edge.to, []);
        undirectedAdj.get(edge.from)!.push(edge.to);
        undirectedAdj.get(edge.to)!.push(edge.from);
      }

      for (const node of remainingNodes) {
        if (!tempVisited.has(node)) {
          // Find all nodes in this component
          const component: string[] = [];
          const q = [node];
          tempVisited.add(node);
          while (q.length > 0) {
            const curr = q.shift()!;
            component.push(curr);
            const neighbors = undirectedAdj.get(curr) || [];
            for (const neighbor of neighbors) {
              if (!tempVisited.has(neighbor)) {
                tempVisited.add(neighbor);
                q.push(neighbor);
              }
            }
          }

          const minNode = component.sort()[0];
          hierarchies.push({
            root: minNode,
            tree: {},
            has_cycle: true
          });
        }
      }
    }

    // 4. Summary
    const nonCyclicTrees = hierarchies.filter(h => !h.has_cycle);
    const cyclicGroups = hierarchies.filter(h => h.has_cycle);

    let largestTreeRoot = "";
    let maxDepth = -1;

    for (const tree of nonCyclicTrees) {
      if (tree.depth > maxDepth) {
        maxDepth = tree.depth;
        largestTreeRoot = tree.root;
      } else if (tree.depth === maxDepth) {
        if (tree.root < largestTreeRoot || largestTreeRoot === "") {
          largestTreeRoot = tree.root;
        }
      }
    }

    res.json({
      user_id,
      email_id,
      college_roll_number,
      hierarchies,
      invalid_entries,
      duplicate_edges,
      summary: {
        total_trees: nonCyclicTrees.length,
        total_cycles: cyclicGroups.length,
        largest_tree_root: largestTreeRoot
      }
    });
  });

  // Serve static files / Vite middleware
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(Number(PORT), "0.0.0.0", () => {
    console.log(`Server running in ${isProduction ? 'production' : 'development'} mode on port ${PORT}`);
  });
}

startServer();
