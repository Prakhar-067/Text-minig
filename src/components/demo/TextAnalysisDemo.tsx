import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { analyzeText } from "@/lib/textAnalysis";
import { AnalysisResults } from "./AnalysisResults";
import { NetworkVisualization } from "./NetworkVisualization";

export const TextAnalysisDemo = () => {
  const [text, setText] = useState("");
  const [analysis, setAnalysis] = useState<ReturnType<typeof analyzeText> | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = () => {
    if (!text.trim()) {
      toast.error("Please enter some text to analyze");
      return;
    }

    setIsAnalyzing(true);
    // Simulate processing time for better UX
    setTimeout(() => {
      const results = analyzeText(text);
      setAnalysis(results);
      setIsAnalyzing(false);
      toast.success("Text analysis complete!");
    }, 500);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-accent" />
            Interactive Text Mining Demo
          </CardTitle>
          <CardDescription>
            Enter text below to analyze word frequency, sentiment, and co-occurrence patterns
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Input Text</label>
            <Textarea
              placeholder="Enter or paste your text here for analysis..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={8}
              className="resize-none"
            />
          </div>
          <Button 
            onClick={handleAnalyze} 
            disabled={isAnalyzing}
            size="lg"
            className="w-full bg-gradient-primary hover:opacity-90 transition-opacity"
          >
            {isAnalyzing ? "Analyzing..." : "Analyze Text"}
          </Button>
        </CardContent>
      </Card>

      {analysis && (
        <>
          <AnalysisResults analysis={analysis} />
          <NetworkVisualization coOccurrences={analysis.coOccurrences} />
        </>
      )}
    </div>
  );
};
