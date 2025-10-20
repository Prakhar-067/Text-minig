import { useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { SocialNetworkAnalysis } from "@/lib/socialNetworkAnalysis";
import * as d3 from "d3";

interface SocialNetworkGraphProps {
  analysis: SocialNetworkAnalysis;
}

export const SocialNetworkGraph = ({ analysis }: SocialNetworkGraphProps) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || analysis.edges.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const width = svgRef.current.clientWidth;
    const height = 500;
    const margin = 50;

    // Create node and link data with proper initialization
    const nodes = analysis.nodes.map(node => ({
      id: node.id,
      sentiment: node.sentiment,
      degree: node.degree,
      x: width / 2 + (Math.random() - 0.5) * 100,
      y: height / 2 + (Math.random() - 0.5) * 100
    }));

    // Detect bidirectional edges and add linknum for proper curve offset
    const linkMap = new Map<string, number>();
    const links = analysis.edges.map(edge => {
      const key1 = `${edge.source}-${edge.target}`;
      const key2 = `${edge.target}-${edge.source}`;
      
      // Check if reverse edge exists
      const reverseExists = analysis.edges.some(
        e => e.source === edge.target && e.target === edge.source
      );
      
      // Assign linknum for curve offset
      let linknum = 0;
      if (reverseExists) {
        if (!linkMap.has(key1) && !linkMap.has(key2)) {
          linkMap.set(key1, 1);
          linkMap.set(key2, -1);
        }
        linknum = linkMap.get(key1) || 0;
      }
      
      return {
        source: edge.source,
        target: edge.target,
        linknum: linknum
      };
    });

    // Create color scale based on sentiment
    const colorScale = d3.scaleLinear<string>()
      .domain([-1, 0, 1])
      .range(["#ef4444", "#94a3b8", "#22c55e"]);

    // Create simulation with better forces
    const simulation = d3.forceSimulation(nodes as any)
      .force("link", d3.forceLink(links).id((d: any) => d.id).distance(120).strength(0.5))
      .force("charge", d3.forceManyBody().strength(-400))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(45))
      .force("x", d3.forceX(width / 2).strength(0.1))
      .force("y", d3.forceY(height / 2).strength(0.1));

    // Create arrow markers with better visibility
    svg.append("defs").selectAll("marker")
      .data(["arrow"])
      .join("marker")
      .attr("id", "arrow")
      .attr("viewBox", "0 -5 10 10")
      .attr("refX", 30)
      .attr("refY", 0)
      .attr("markerWidth", 8)
      .attr("markerHeight", 8)
      .attr("orient", "auto")
      .append("path")
      .attr("d", "M0,-5L10,0L0,5")
      .attr("fill", "#64748b");

    // Create links with curved paths
    const link = svg.append("g")
      .selectAll("path")
      .data(links)
      .join("path")
      .attr("stroke", "#64748b")
      .attr("stroke-width", 2.5)
      .attr("fill", "none")
      .attr("marker-end", "url(#arrow)")
      .attr("opacity", 0.7);

    // Create node groups
    const node = svg.append("g")
      .selectAll("g")
      .data(nodes)
      .join("g")
      .style("cursor", "grab")
      .call(d3.drag<any, any>()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended));

    // Add circles to nodes with proper sizing
    node.append("circle")
      .attr("r", (d: any) => Math.max(25, 20 + d.degree * 4))
      .attr("fill", (d: any) => colorScale(d.sentiment))
      .attr("stroke", "#ffffff")
      .attr("stroke-width", 3)
      .style("filter", "drop-shadow(0px 2px 4px rgba(0,0,0,0.2))");

    // Add labels with better visibility
    node.append("text")
      .text((d: any) => d.id)
      .attr("text-anchor", "middle")
      .attr("dy", "0.35em")
      .attr("font-size", "13px")
      .attr("font-weight", "600")
      .attr("fill", "#1e293b")
      .attr("stroke", "#ffffff")
      .attr("stroke-width", 3)
      .attr("paint-order", "stroke")
      .attr("pointer-events", "none");

    // Add hover effects
    node.on("mouseenter", function() {
      d3.select(this).select("circle")
        .transition()
        .duration(200)
        .attr("stroke-width", 5);
    }).on("mouseleave", function() {
      d3.select(this).select("circle")
        .transition()
        .duration(200)
        .attr("stroke-width", 3);
    });

    // Update positions on tick with boundary constraints
    simulation.on("tick", () => {
      // Constrain nodes to viewport
      nodes.forEach((d: any) => {
        d.x = Math.max(margin, Math.min(width - margin, d.x));
        d.y = Math.max(margin, Math.min(height - margin, d.y));
      });

      // Update link positions with curved paths
      link.attr("d", (d: any) => {
        const dx = d.target.x - d.source.x;
        const dy = d.target.y - d.source.y;
        const dr = Math.sqrt(dx * dx + dy * dy);
        
        // If no bidirectional edge, use simple curve
        if (d.linknum === 0) {
          const curve = dr * 0.15;
          return `M${d.source.x},${d.source.y}Q${(d.source.x + d.target.x) / 2},${(d.source.y + d.target.y) / 2 - curve} ${d.target.x},${d.target.y}`;
        }
        
        // For bidirectional edges, create offset curves
        const offsetDistance = 20; // Distance to offset the curve
        
        // Calculate perpendicular offset
        const offsetX = -dy / dr * offsetDistance * d.linknum;
        const offsetY = dx / dr * offsetDistance * d.linknum;
        
        // Calculate control point with offset
        const controlX = (d.source.x + d.target.x) / 2 + offsetX;
        const controlY = (d.source.y + d.target.y) / 2 + offsetY;
        
        return `M${d.source.x},${d.source.y}Q${controlX},${controlY} ${d.target.x},${d.target.y}`;
      });

      node.attr("transform", (d: any) => `translate(${d.x},${d.y})`);
    });

    // Drag functions
    function dragstarted(event: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
      d3.select(event.sourceEvent.target.parentNode)
        .style("cursor", "grabbing");
    }

    function dragged(event: any) {
      event.subject.fx = Math.max(margin, Math.min(width - margin, event.x));
      event.subject.fy = Math.max(margin, Math.min(height - margin, event.y));
    }

    function dragended(event: any) {
      if (!event.active) simulation.alphaTarget(0);
      event.subject.fx = null;
      event.subject.fy = null;
      d3.select(event.sourceEvent.target.parentNode)
        .style("cursor", "grab");
    }

    // Run simulation for a bit to stabilize
    simulation.tick(100);

    return () => {
      simulation.stop();
    };
  }, [analysis]);

  if (analysis.edges.length === 0) {
    return null;
  }

  return (
    <Card className="shadow-card animate-fade-in">
      <CardHeader>
        <CardTitle>Social Network Visualization</CardTitle>
        <CardDescription>
          Node size represents degree centrality. Colors represent sentiment: 
          <span className="text-green-600 font-semibold"> Green=Positive</span>, 
          <span className="text-slate-600 font-semibold"> Gray=Neutral</span>, 
          <span className="text-red-600 font-semibold"> Red=Negative</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <svg
          ref={svgRef}
          className="w-full border rounded-lg bg-muted/20"
          style={{ height: "500px" }}
        />
      </CardContent>
    </Card>
  );
};
