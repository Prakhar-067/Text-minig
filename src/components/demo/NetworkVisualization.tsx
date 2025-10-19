import { useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CoOccurrence } from "@/lib/textAnalysis";
import * as d3 from "d3";
import { Network } from "lucide-react";

interface NetworkVisualizationProps {
  coOccurrences: CoOccurrence[];
}

interface Node extends d3.SimulationNodeDatum {
  id: string;
  group: number;
}

interface Link extends d3.SimulationLinkDatum<Node> {
  value: number;
}

export const NetworkVisualization = ({ coOccurrences }: NetworkVisualizationProps) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || coOccurrences.length === 0) return;

    // Clear previous visualization
    d3.select(svgRef.current).selectAll("*").remove();

    const width = svgRef.current.clientWidth;
    const height = 400;

    // Create nodes from co-occurrences
    const nodeMap = new Map<string, Node>();
    coOccurrences.forEach((d, i) => {
      if (!nodeMap.has(d.source)) {
        nodeMap.set(d.source, { id: d.source, group: i % 5 });
      }
      if (!nodeMap.has(d.target)) {
        nodeMap.set(d.target, { id: d.target, group: i % 5 });
      }
    });

    const nodes: Node[] = Array.from(nodeMap.values());
    const links: Link[] = coOccurrences.map(d => ({
      source: d.source,
      target: d.target,
      value: d.value,
    }));

    // Color scale
    const colorScale = d3.scaleOrdinal<number, string>()
      .domain([0, 1, 2, 3, 4])
      .range([
        "hsl(215, 85%, 55%)",
        "hsl(180, 75%, 50%)",
        "hsl(270, 70%, 60%)",
        "hsl(150, 65%, 55%)",
        "hsl(30, 80%, 60%)",
      ]);

    // Create SVG
    const svg = d3.select(svgRef.current)
      .attr("width", width)
      .attr("height", height)
      .attr("viewBox", [0, 0, width, height] as any);

    // Create force simulation
    const simulation = d3.forceSimulation<Node>(nodes)
      .force("link", d3.forceLink<Node, Link>(links).id(d => d.id).distance(80))
      .force("charge", d3.forceManyBody().strength(-200))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(30));

    // Create links
    const link = svg.append("g")
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke", "hsl(var(--border))")
      .attr("stroke-opacity", 0.6)
      .attr("stroke-width", d => Math.sqrt(d.value) * 2);

    // Create nodes
    const node = svg.append("g")
      .selectAll("g")
      .data(nodes)
      .join("g")
      .call(d3.drag<SVGGElement, Node>()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended) as any);

    node.append("circle")
      .attr("r", 12)
      .attr("fill", d => colorScale(d.group))
      .attr("stroke", "hsl(var(--card))")
      .attr("stroke-width", 2);

    node.append("text")
      .text(d => d.id)
      .attr("x", 16)
      .attr("y", 4)
      .attr("font-size", "12px")
      .attr("fill", "hsl(var(--foreground))")
      .attr("font-weight", 500);

    // Update positions on tick
    simulation.on("tick", () => {
      link
        .attr("x1", d => (d.source as Node).x!)
        .attr("y1", d => (d.source as Node).y!)
        .attr("x2", d => (d.target as Node).x!)
        .attr("y2", d => (d.target as Node).y!);

      node.attr("transform", d => `translate(${d.x},${d.y})`);
    });

    function dragstarted(event: d3.D3DragEvent<SVGGElement, Node, Node>) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }

    function dragged(event: d3.D3DragEvent<SVGGElement, Node, Node>) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragended(event: d3.D3DragEvent<SVGGElement, Node, Node>) {
      if (!event.active) simulation.alphaTarget(0);
      event.subject.fx = null;
      event.subject.fy = null;
    }

    return () => {
      simulation.stop();
    };
  }, [coOccurrences]);

  if (coOccurrences.length === 0) {
    return null;
  }

  return (
    <Card className="shadow-elevated animate-scale-in">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Network className="h-5 w-5 text-accent" />
          Word Co-occurrence Network
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Visualizing word relationships - nodes represent words, edges show co-occurrence
        </p>
      </CardHeader>
      <CardContent>
        <div className="w-full bg-muted/30 rounded-lg p-4">
          <svg ref={svgRef} className="w-full" />
        </div>
      </CardContent>
    </Card>
  );
};
